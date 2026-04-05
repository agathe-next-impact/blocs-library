<?php
/**
 * Rendu côté serveur du bloc Fond aquarelle.
 */

defined( 'ABSPATH' ) || exit;

$brush_speed   = isset( $attributes['brushSpeed'] ) ? (float) $attributes['brushSpeed'] : 2.5;
$opacity       = isset( $attributes['opacity'] )    ? (int) $attributes['opacity']      : 100;
$replay_button = ! empty( $attributes['replayButton'] );

$svg_path = __DIR__ . '/watercolor.svg';
if ( function_exists( 'opcache_invalidate' ) ) {
	opcache_invalidate( $svg_path, true );
	opcache_invalidate( __FILE__, true );
}
clearstatcache( true, $svg_path );

$svg_html = file_exists( $svg_path ) ? file_get_contents( $svg_path ) : '<!-- SVG introuvable -->';

/* Appliquer le multiplicateur de vitesse sur les custom properties.
   On multiplie les --wc-dur et --wc-delay par le ratio. */
if ( abs( $brush_speed - 2.5 ) > 0.01 ) {
	$ratio = $brush_speed / 2.5;
	$svg_html = preg_replace_callback(
		'/--wc-(dur|delay):([0-9.]+)s/',
		function ( $m ) use ( $ratio ) {
			$new = round( (float) $m[2] * $ratio, 2 );
			return '--wc-' . $m[1] . ':' . $new . 's';
		},
		$svg_html
	);
}

$layer_style = sprintf( 'opacity:%s;', $opacity / 100 );

$wrapper_attributes = get_block_wrapper_attributes( [
	'class' => 'wp-block-studio-watercolor-bg',
] );
?>

<style>
@keyframes wc-draw{to{stroke-dashoffset:0}}
</style>
<div <?php echo $wrapper_attributes; ?>>
	<div class="wc-layer" style="<?php echo esc_attr( $layer_style ); ?>" aria-hidden="true">
		<?php echo $svg_html; ?>
	</div>

	<div class="wc-content">
		<?php echo $content; ?>
	</div>

	<?php if ( $replay_button ) : ?>
		<button class="wc-replay-btn" type="button" aria-label="Rejouer l'animation">
			↺ Rejouer
		</button>
	<?php endif; ?>
</div>
