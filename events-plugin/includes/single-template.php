<?php
/**
 * Chargement du template single pour le CPT « evenement ».
 *
 * Le thème peut surcharger en plaçant son propre `single-evenement.php`.
 */

defined( 'ABSPATH' ) || exit;

/**
 * Charge le template single du plugin si le thème n'en fournit pas.
 *
 * @param string $template Template courant.
 * @return string
 */
function evp_load_single_template( $template ) {
	if ( is_singular( 'evenement' ) ) {
		$theme_file = locate_template( [ 'single-evenement.php' ] );
		if ( ! $theme_file ) {
			return EVP_PLUGIN_DIR . 'templates/single-evenement.php';
		}
	}
	return $template;
}
add_filter( 'single_template', 'evp_load_single_template' );

/**
 * Charge un template d'archive minimal si le thème n'en fournit pas.
 *
 * @param string $template Template courant.
 * @return string
 */
function evp_load_archive_template( $template ) {
	if ( is_post_type_archive( 'evenement' ) ) {
		$theme_file = locate_template( [ 'archive-evenement.php' ] );
		if ( ! $theme_file ) {
			$plugin_file = EVP_PLUGIN_DIR . 'templates/archive-evenement.php';
			if ( file_exists( $plugin_file ) ) {
				return $plugin_file;
			}
		}
	}
	return $template;
}
add_filter( 'archive_template', 'evp_load_archive_template' );

/**
 * Helper formaté : renvoie la date d'un événement (avec fin éventuelle).
 *
 * @param int $post_id ID de l'événement.
 * @return string
 */
function evp_format_event_date( $post_id ) {
	$start = get_post_meta( $post_id, '_evp_event_date', true );
	$end   = get_post_meta( $post_id, '_evp_event_end_date', true );

	if ( ! $start ) {
		return '';
	}

	$start_fmt = date_i18n( 'l j F Y', strtotime( $start ) );

	if ( $end && $end !== $start ) {
		$end_fmt = date_i18n( 'l j F Y', strtotime( $end ) );
		return sprintf(
			/* translators: 1: date début, 2: date fin */
			__( 'Du %1$s au %2$s', 'events-plugin' ),
			$start_fmt,
			$end_fmt
		);
	}

	return $start_fmt;
}

/**
 * Helper formaté : prix de l'événement (« Gratuit » ou montant).
 *
 * @param int $post_id ID de l'événement.
 * @return string
 */
function evp_format_event_price( $post_id ) {
	$price = get_post_meta( $post_id, '_evp_event_price', true );
	if ( '' === $price || null === $price ) {
		return '';
	}
	if ( 0.0 === (float) $price ) {
		return __( 'Gratuit', 'events-plugin' );
	}
	return number_format_i18n( (float) $price, 2 ) . ' €';
}
