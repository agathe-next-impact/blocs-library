<?php
/**
 * Rendu côté serveur du bloc Section fond animé.
 * Redistribution des blobs : rectangles (bords) et triangles (coins).
 */

defined( 'ABSPATH' ) || exit;

$svg_opacity     = isset( $attributes['svgOpacity'] )         ? (int) $attributes['svgOpacity']        : 100;
$svg_scale       = isset( $attributes['svgScale'] )           ? (int) $attributes['svgScale']          : 100;
$animation_speed = isset( $attributes['animationSpeed'] )     ? $attributes['animationSpeed']          : 'normal';
$animation_dir   = isset( $attributes['animationDirection'] ) ? $attributes['animationDirection']      : 'center';
$blob_position   = isset( $attributes['blobPosition'] )       ? $attributes['blobPosition']            : 'center';
$replay_button   = ! empty( $attributes['replayButton'] );

$speed_class = 'abb-speed-' . esc_attr( $animation_speed );
$dir_class   = 'abb-dir-'   . esc_attr( $animation_dir );

/* ---- Constantes du viewBox ---- */
$W  = 680;  $H  = 450;
$HW = 340;  $HH = 225;

/**
 * Remap (u, v) ∈ [0,1]² → (x, y) dans le viewBox selon la position.
 * Rectangles pour les bords, triangles plein-conteneur pour les coins.
 * MIN = spread minimum (10%) aux apex pour éviter l'empilement.
 */
function abb_map_position( float $u, float $v, string $pos, int $W, int $H, int $HW, int $HH ): array {
	$MIN = 0.1;

	switch ( $pos ) {
		/* Bords — rectangles */
		case 'top-center':    return [ $u * $W,        $v * $HH ];
		case 'bottom-center': return [ $u * $W,        $HH + $v * $HH ];
		case 'center-left':   return [ $u * $HW,       $v * $H ];
		case 'center-right':  return [ $HW + $u * $HW, $v * $H ];

		/* bottom-left : apex (0,0) → base (0,H)-(W,H)                 */
		/* v=0 → haut (10% largeur), v=1 → bas (pleine largeur)        */
		case 'bottom-left':
			$spread = ($MIN + (1 - $MIN) * $v) * $W;
			return [ $u * $spread,  $v * $H ];

		/* bottom-right : apex (W,0) → base (0,H)-(W,H)                */
		case 'bottom-right':
			$spread = ($MIN + (1 - $MIN) * $v) * $W;
			return [ $W - $spread + $u * $spread,  $v * $H ];

		/* top-left : apex (0,H) → base (0,0)-(W,0)                    */
		/* v=0 → haut (pleine largeur), v=1 → bas (10% largeur)        */
		case 'top-left':
			$spread = ($MIN + (1 - $MIN) * (1 - $v)) * $W;
			return [ $u * $spread,  $v * $H ];

		/* top-right : apex (W,H) → base (0,0)-(W,0)                   */
		case 'top-right':
			$spread = ($MIN + (1 - $MIN) * (1 - $v)) * $W;
			return [ $W - $spread + $u * $spread,  $v * $H ];

		/* Plein */
		default:
			return [ $u * $W, $v * $H ];
	}
}

/* ---- Charger le SVG ---- */
$svg_path = __DIR__ . '/svg/taches-peinture.svg';
if ( function_exists( 'opcache_invalidate' ) ) {
	opcache_invalidate( $svg_path, true );
	opcache_invalidate( __FILE__, true );
}
clearstatcache( true, $svg_path );

$svg_html  = file_exists( $svg_path ) ? file_get_contents( $svg_path ) : '<!-- SVG introuvable -->';
$svg_mtime = file_exists( $svg_path ) ? filemtime( $svg_path )         : 0;

/* ---- Redistribuer les blobs ---- */
if ( $blob_position !== 'center' ) {
	$svg_html = preg_replace_callback(
		'/translate\(\s*([0-9.]+)\s*,\s*([0-9.]+)\s*\)/',
		function ( $m ) use ( $blob_position, $W, $H, $HW, $HH ) {
			$u = (float) $m[1] / $W;
			$v = (float) $m[2] / $H;
			$p = abb_map_position( $u, $v, $blob_position, $W, $H, $HW, $HH );
			return 'translate(' . round( $p[0] ) . ',' . round( $p[1] ) . ')';
		},
		$svg_html
	);
}

$layer_style = sprintf(
	'opacity:%s;transform:scale(%s);',
	$svg_opacity / 100,
	$svg_scale / 100
);

$wrapper_attributes = get_block_wrapper_attributes( [
	'class' => 'wp-block-studio-animated-bg ' . $dir_class,
] );

/* ---- Keyframes inline ---- */
$kf = [
	'center'   => '@keyframes abb-pop{from{opacity:0;transform:scale(0)}to{opacity:1;transform:scale(1)}}',
	'b-to-t'   => '@keyframes abb-pop-b-to-t{from{opacity:0;transform:scale(0) translateY(30vh)}to{opacity:1;transform:scale(1) translateY(0)}}',
	't-to-b'   => '@keyframes abb-pop-t-to-b{from{opacity:0;transform:scale(0) translateY(-30vh)}to{opacity:1;transform:scale(1) translateY(0)}}',
	'l-to-r'   => '@keyframes abb-pop-l-to-r{from{opacity:0;transform:scale(0) translateX(-30vw)}to{opacity:1;transform:scale(1) translateX(0)}}',
	'r-to-l'   => '@keyframes abb-pop-r-to-l{from{opacity:0;transform:scale(0) translateX(30vw)}to{opacity:1;transform:scale(1) translateX(0)}}',
	'br-to-tl' => '@keyframes abb-pop-br-to-tl{from{opacity:0;transform:scale(0) translate(25vw,25vh)}to{opacity:1;transform:scale(1) translate(0,0)}}',
	'bl-to-tr' => '@keyframes abb-pop-bl-to-tr{from{opacity:0;transform:scale(0) translate(-25vw,25vh)}to{opacity:1;transform:scale(1) translate(0,0)}}',
	'tr-to-bl' => '@keyframes abb-pop-tr-to-bl{from{opacity:0;transform:scale(0) translate(25vw,-25vh)}to{opacity:1;transform:scale(1) translate(0,0)}}',
	'tl-to-br' => '@keyframes abb-pop-tl-to-br{from{opacity:0;transform:scale(0) translate(-25vw,-25vh)}to{opacity:1;transform:scale(1) translate(0,0)}}',
];
$inline_kf = $kf['center'];
if ( $animation_dir !== 'center' && isset( $kf[ $animation_dir ] ) ) {
	$inline_kf .= $kf[ $animation_dir ];
}
?>

<!-- ABB debug: mtime=<?php echo $svg_mtime; ?> pos=<?php echo $blob_position; ?> -->
<style><?php echo $inline_kf; ?></style>
<div <?php echo $wrapper_attributes; ?>>
	<div class="abb-svg-layer <?php echo $speed_class; ?>"
	     style="<?php echo esc_attr( $layer_style ); ?>"
	     aria-hidden="true">
		<?php echo $svg_html; ?>
	</div>

	<div class="abb-content">
		<?php echo $content; ?>
	</div>

	<?php if ( $replay_button ) : ?>
		<button class="abb-replay-btn" type="button" aria-label="<?php esc_attr_e( 'Rejouer l\'animation', 'animated-bg-block' ); ?>">
			↺ Rejouer
		</button>
	<?php endif; ?>
</div>
