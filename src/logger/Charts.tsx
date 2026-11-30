// Line charts for the log viewer, drawn with react-native-svg. Drag across a
// chart to move the cursor; the screen shows every value at that moment.
import React, { useMemo, useRef, useState } from 'react';
import { LayoutChangeEvent, PanResponder, StyleSheet, View } from 'react-native';
import Svg, { Circle, Line, Polyline, Rect, Text as SvgText } from 'react-native-svg';
import { SANS, Theme, useTheme } from '../theme';
import { decimate, LogMarker, Series } from './format';
import { projectRoute, routeIndexAt, RoutePoint } from './gps';

// One accent in a chart: the lead series is orange, the rest are neutral steps.
// Past four series the steps repeat, told apart by a dash (chartDash).
export function chartColours(t: Theme): string[] {
  return [t.accent, t.text, t.muted, t.faint];
}

export function chartDash(i: number): string | undefined {
  const round = Math.floor(i / 4);
  return round === 0 ? undefined : round === 1 ? '6,3' : '2,3';
}

export interface ChartLine {
  series: Series;
  colour: string;
  // Dash pattern for a series that repeats a neutral step.
  dash?: string;
  // The value range drawn from bottom to top.
  lo: number;
  hi: number;
}

const PAD_Y = 8;

export const LogChart = React.memo(function LogChart({
  lines,
  durationMs,
  height = 120,
  markers,
  cursor,
  onScrub,
  topLabel,
  bottomLabel,
  accessibilityLabel,
}: {
  lines: ChartLine[];
  durationMs: number;
  height?: number;
  markers: LogMarker[];
  cursor: number | null;
  onScrub: (t: number) => void;
  topLabel?: string;
  bottomLabel?: string;
  accessibilityLabel: string;
}) {
  const t = useTheme();
  const [width, setWidth] = useState(0);
  const span = Math.max(1, durationMs);
  const widthRef = useRef(0);
  widthRef.current = width;
  const scrubRef = useRef(onScrub);
  scrubRef.current = onScrub;
  const startX = useRef(0);
  const lastPx = useRef(-1);

  // Reports a time only when the finger has moved to another pixel column.
  const emit = (x: number) => {
    const w = Math.max(1, widthRef.current);
    const px = Math.round(Math.max(0, Math.min(w, x)));
    if (px === lastPx.current) return;
    lastPx.current = px;
    scrubRef.current((px / w) * span);
  };
  const pan = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > Math.abs(g.dy),
        onPanResponderGrant: (e) => {
          startX.current = e.nativeEvent.locationX;
          lastPx.current = -1;
          emit(startX.current);
        },
        onPanResponderMove: (_, g) => emit(startX.current + g.dx),
        // A vertical swipe scrolls the page instead.
        onPanResponderTerminationRequest: () => true,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [span],
  );

  const plot = useMemo(() => {
    if (!width) return [];
    const h = height - PAD_Y * 2;
    return lines.map((l) => {
      const s = decimate(l.series, Math.max(40, Math.floor(width)));
      const range = l.hi - l.lo || 1;
      const xy: { x: number; y: number }[] = [];
      for (let i = 0; i < s.t.length; i++) xy.push({ x: (s.t[i] / span) * width, y: PAD_Y + (1 - (s.v[i] - l.lo) / range) * h });
      return { colour: l.colour, dash: l.dash, points: xy.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' '), dot: xy.length === 1 ? xy[0] : null };
    });
  }, [lines, width, height, span]);

  const cx = cursor != null && width ? (cursor / span) * width : null;
  return (
    <View
      accessible
      accessibilityLabel={accessibilityLabel}
      accessibilityHint="Drag across the chart to read the values at a moment"
      onLayout={(e: LayoutChangeEvent) => setWidth(Math.round(e.nativeEvent.layout.width))}
      style={[styles.box, { height, backgroundColor: t.sunken + '66' }]}
      {...pan.panHandlers}
    >
      {width ? (
        <Svg width={width} height={height}>
          <Line x1={0} x2={width} y1={height / 2} y2={height / 2} stroke={t.border} strokeWidth={StyleSheet.hairlineWidth} />
          {markers.map((m) => {
            const x = (m.t / span) * width;
            return (
              <React.Fragment key={m.n}>
                <Line x1={x} x2={x} y1={0} y2={height} stroke={t.accent} strokeWidth={1} strokeDasharray="3,3" />
                <Rect x={x + 2} y={2} width={m.n > 9 ? 18 : 12} height={14} rx={4} fill={t.accent} />
                <SvgText x={x + (m.n > 9 ? 11 : 8)} y={13} fontFamily={SANS} fontSize={10} fontWeight="600" fill={t.onAccent} textAnchor="middle">
                  {String(m.n)}
                </SvgText>
              </React.Fragment>
            );
          })}
          {plot.map((p, i) =>
            p.dot ? (
              <Rect key={i} x={p.dot.x - 2} y={p.dot.y - 2} width={4} height={4} fill={p.colour} />
            ) : (
              <Polyline key={i} points={p.points} fill="none" stroke={p.colour} strokeDasharray={p.dash} strokeWidth={1.75} strokeLinejoin="round" strokeLinecap="round" />
            ),
          )}
          {cx != null ? <Line x1={cx} x2={cx} y1={0} y2={height} stroke={t.text} strokeWidth={1.25} /> : null}
          {topLabel ? (
            <SvgText x={width - 4} y={12} fontFamily={SANS} fontSize={10} fill={t.muted} textAnchor="end">
              {topLabel}
            </SvgText>
          ) : null}
          {bottomLabel ? (
            <SvgText x={width - 4} y={height - 4} fontFamily={SANS} fontSize={10} fill={t.muted} textAnchor="end">
              {bottomLabel}
            </SvgText>
          ) : null}
        </Svg>
      ) : null}
    </View>
  );
});

// The route of a log with GPS, north up, no map underneath. Green dot: start.
// Square: end. Numbered dots: markers. Drag on the route to move the cursor
// to the nearest point.
export const RouteView = React.memo(function RouteView({
  route,
  markers,
  cursor,
  onScrub,
  height = 240,
  accessibilityLabel,
}: {
  route: RoutePoint[];
  markers: LogMarker[];
  cursor: number | null;
  onScrub: (t: number) => void;
  height?: number;
  accessibilityLabel: string;
}) {
  const t = useTheme();
  const [width, setWidth] = useState(0);
  const pts = useMemo(() => (width ? projectRoute(route, width, height, 14) : []), [route, width, height]);
  const ptsRef = useRef(pts);
  ptsRef.current = pts;
  const scrubRef = useRef(onScrub);
  scrubRef.current = onScrub;
  const routeRef = useRef(route);
  routeRef.current = route;
  const origin = useRef({ x: 0, y: 0 });
  const lastIdx = useRef(-1);

  const nearest = (x: number, y: number) => {
    const p = ptsRef.current;
    let best = -1;
    let d = Infinity;
    for (let i = 0; i < p.length; i++) {
      const dd = (p[i].x - x) ** 2 + (p[i].y - y) ** 2;
      if (dd < d) {
        d = dd;
        best = i;
      }
    }
    // Only when the nearest point changes.
    if (best >= 0 && best !== lastIdx.current) {
      lastIdx.current = best;
      scrubRef.current(routeRef.current[best].t);
    }
  };
  const pan = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        // A vertical swipe scrolls the page, as on the line chart.
        onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > Math.abs(g.dy),
        onPanResponderGrant: (e) => {
          lastIdx.current = -1;
          origin.current = { x: e.nativeEvent.locationX, y: e.nativeEvent.locationY };
          nearest(origin.current.x, origin.current.y);
        },
        onPanResponderMove: (_, g) => nearest(origin.current.x + g.dx, origin.current.y + g.dy),
        onPanResponderTerminationRequest: () => true,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const line = pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const at = cursor != null && pts.length ? pts[routeIndexAt(route, cursor)] : null;
  const end = pts[pts.length - 1];
  return (
    <View
      accessible
      accessibilityLabel={accessibilityLabel}
      accessibilityHint="Drag along the route to read the values at that point"
      onLayout={(e: LayoutChangeEvent) => setWidth(Math.round(e.nativeEvent.layout.width))}
      style={[styles.box, { height, backgroundColor: t.sunken + '66' }]}
      {...pan.panHandlers}
    >
      {width && pts.length ? (
        <Svg width={width} height={height}>
          {pts.length > 1 ? <Polyline points={line} fill="none" stroke={t.text} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round" /> : null}
          <Circle cx={pts[0].x} cy={pts[0].y} r={6} fill={t.muted} stroke={t.surface} strokeWidth={2} />
          {pts.length > 1 ? <Rect x={end.x - 5} y={end.y - 5} width={10} height={10} rx={2} fill={t.text} stroke={t.surface} strokeWidth={2} /> : null}
          {markers.map((m) => {
            const p = pts[routeIndexAt(route, m.t)];
            if (!p) return null;
            return (
              <React.Fragment key={m.n}>
                <Circle cx={p.x} cy={p.y} r={8} fill={t.accent} />
                <SvgText x={p.x} y={p.y + 3.5} fontFamily={SANS} fontSize={10} fontWeight="600" fill={t.onAccent} textAnchor="middle">
                  {String(m.n)}
                </SvgText>
              </React.Fragment>
            );
          })}
          {at ? <Circle cx={at.x} cy={at.y} r={7} fill="none" stroke={t.text} strokeWidth={2.5} /> : null}
        </Svg>
      ) : null}
    </View>
  );
});

const styles = StyleSheet.create({
  box: { borderRadius: 10, overflow: 'hidden' },
});
