<?php
/**
 * Rendu côté serveur du bloc Typewriter animé.
 */

defined( 'ABSPATH' ) || exit;

$phrases        = $attributes['phrases']       ?? [ 'Bienvenue' ];
$font_size      = $attributes['fontSize']      ?? 'clamp(2rem, 5vw, 4rem)';
$font_family    = $attributes['fontFamily']     ?? 'inherit';
$font_weight    = $attributes['fontWeight']     ?? '700';
$text_color     = $attributes['textColor']      ?? '#ffffff';
$text_align     = $attributes['textAlign']      ?? 'center';
$typing_speed   = (int) ( $attributes['typingSpeed']   ?? 80 );
$deleting_speed = (int) ( $attributes['deletingSpeed'] ?? 40 );
$pause_between  = (int) ( $attributes['pauseBetween']  ?? 1500 );
$start_delay    = (int) ( $attributes['startDelay']    ?? 1000 );
$loop           = ! empty( $attributes['loop'] );
$show_cursor    = ! empty( $attributes['showCursor'] );

$inline_style = sprintf(
	'font-size:%s;font-family:%s;font-weight:%s;color:%s;text-align:%s;',
	esc_attr( $font_size ),
	esc_attr( $font_family ),
	esc_attr( $font_weight ),
	esc_attr( $text_color ),
	esc_attr( $text_align )
);

$wrapper_attributes = get_block_wrapper_attributes( [
	'class'               => 'wp-block-studio-typewriter',
	'style'               => $inline_style,
	'data-phrases'        => wp_json_encode( $phrases ),
	'data-typing-speed'   => $typing_speed,
	'data-deleting-speed' => $deleting_speed,
	'data-pause-between'  => $pause_between,
	'data-start-delay'    => $start_delay,
	'data-loop'           => $loop ? '1' : '0',
] );
?>

<div <?php echo $wrapper_attributes; ?>
     role="marquee"
     aria-label="<?php echo esc_attr( implode( ' — ', $phrases ) ); ?>">
	<span class="abt-text" aria-live="polite"></span><?php
	if ( $show_cursor ) : ?><span class="abt-cursor" aria-hidden="true">|</span><?php endif;
?>
</div>
