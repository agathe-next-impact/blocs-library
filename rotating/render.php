<?php
/**
 * Rendu côté serveur du bloc Texte rotatif.
 */

defined( 'ABSPATH' ) || exit;

$phrases             = $attributes['phrases']            ?? [ 'Bienvenue' ];
$font_size           = $attributes['fontSize']           ?? 'clamp(2rem, 5vw, 4rem)';
$font_family         = $attributes['fontFamily']         ?? 'inherit';
$font_weight         = $attributes['fontWeight']         ?? '700';
$text_color          = $attributes['textColor']          ?? '#ffffff';
$text_align          = $attributes['textAlign']          ?? 'center';
$pause_between       = (int) ( $attributes['pauseBetween']       ?? 2500 );
$start_delay         = (int) ( $attributes['startDelay']         ?? 1000 );
$transition_duration = (int) ( $attributes['transitionDuration'] ?? 600 );
$effect              = $attributes['effect']             ?? 'slide-up';
$loop                = ! empty( $attributes['loop'] );
$show_cursor         = ! empty( $attributes['showCursor'] );

$inline_style = sprintf(
	'font-size:%s;font-family:%s;font-weight:%s;color:%s;text-align:%s;',
	esc_attr( $font_size ),
	esc_attr( $font_family ),
	esc_attr( $font_weight ),
	esc_attr( $text_color ),
	esc_attr( $text_align )
);

$wrapper_attributes = get_block_wrapper_attributes( [
	'class'                    => 'wp-block-studio-rotating-text',
	'style'                    => $inline_style,
	'data-phrases'             => wp_json_encode( $phrases ),
	'data-pause-between'       => $pause_between,
	'data-start-delay'         => $start_delay,
	'data-transition-duration' => $transition_duration,
	'data-effect'              => esc_attr( $effect ),
	'data-loop'                => $loop ? '1' : '0',
] );
?>

<div <?php echo $wrapper_attributes; ?>
     role="marquee"
     aria-label="<?php echo esc_attr( implode( ' — ', $phrases ) ); ?>">
	<span class="abr-stage">
		<span class="abr-phrase abr-visible" aria-live="polite"><?php echo esc_html( $phrases[0] ?? '' ); ?></span>
		<span class="abr-phrase" aria-hidden="true"></span>
	</span><?php
	if ( $show_cursor ) : ?><span class="abt-cursor" aria-hidden="true">|</span><?php endif;
?>
</div>
