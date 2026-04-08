<?php
/**
 * Helper d'affichage du formulaire d'inscription.
 *
 * Stratégie : on délègue le rendu à un plugin de formulaire externe (idéalement gratuit).
 * Forminator est privilégié car il gère Stripe et PayPal nativement dans sa version gratuite.
 */

defined( 'ABSPATH' ) || exit;

/**
 * Renvoie le HTML du formulaire d'inscription pour un événement.
 *
 * @param int $post_id ID de l'événement.
 * @return string HTML prêt à afficher.
 */
function evp_get_registration_form( $post_id ) {
	$source    = get_post_meta( $post_id, '_evp_event_form_source', true );
	$form_id   = (int) get_post_meta( $post_id, '_evp_event_form_id', true );
	$shortcode = get_post_meta( $post_id, '_evp_event_form_shortcode', true );

	if ( ! $source ) {
		$source = 'auto';
	}

	if ( 'none' === $source ) {
		return '';
	}

	// Shortcode personnalisé : on l'exécute tel quel.
	if ( 'shortcode' === $source && ! empty( $shortcode ) ) {
		return do_shortcode( $shortcode );
	}

	// Détection automatique : on choisit le premier plugin disponible.
	if ( 'auto' === $source ) {
		if ( class_exists( 'Forminator' ) || defined( 'FORMINATOR_VERSION' ) ) {
			$source = 'forminator';
		} elseif ( defined( 'WPCF7_VERSION' ) ) {
			$source = 'cf7';
		} elseif ( defined( 'WPFORMS_VERSION' ) ) {
			$source = 'wpforms';
		} else {
			return evp_get_no_form_notice();
		}
	}

	switch ( $source ) {
		case 'forminator':
			if ( ! ( class_exists( 'Forminator' ) || defined( 'FORMINATOR_VERSION' ) ) ) {
				return evp_get_missing_plugin_notice( 'Forminator', 'forminator' );
			}
			if ( ! $form_id ) {
				return evp_get_missing_form_id_notice();
			}
			return do_shortcode( '[forminator_form id="' . $form_id . '"]' );

		case 'cf7':
			if ( ! defined( 'WPCF7_VERSION' ) ) {
				return evp_get_missing_plugin_notice( 'Contact Form 7', 'contact-form-7' );
			}
			if ( ! $form_id ) {
				return evp_get_missing_form_id_notice();
			}
			return do_shortcode( '[contact-form-7 id="' . $form_id . '"]' );

		case 'wpforms':
			if ( ! defined( 'WPFORMS_VERSION' ) ) {
				return evp_get_missing_plugin_notice( 'WPForms', 'wpforms-lite' );
			}
			if ( ! $form_id ) {
				return evp_get_missing_form_id_notice();
			}
			return do_shortcode( '[wpforms id="' . $form_id . '"]' );
	}

	return '';
}

/**
 * Notice : aucun plugin de formulaire détecté.
 */
function evp_get_no_form_notice() {
	if ( ! current_user_can( 'manage_options' ) ) {
		return '';
	}
	$url = admin_url( 'plugin-install.php?s=forminator&tab=search&type=term' );
	return '<div class="evp-form-notice">'
		. '<p><strong>' . esc_html__( 'Inscription en ligne indisponible', 'events-plugin' ) . '</strong></p>'
		. '<p>' . esc_html__( 'Aucun plugin de formulaire n\'est installé. Pour activer l\'inscription payante, installez ', 'events-plugin' )
		. '<a href="' . esc_url( $url ) . '"><strong>Forminator</strong></a> '
		. esc_html__( '(gratuit, gère Stripe & PayPal).', 'events-plugin' ) . '</p>'
		. '<p><em>' . esc_html__( '(Ce message n\'est visible que par les administrateurs.)', 'events-plugin' ) . '</em></p>'
		. '</div>';
}

/**
 * Notice : plugin référencé mais non actif.
 *
 * @param string $name Nom lisible.
 * @param string $slug Slug pour le lien d'installation.
 */
function evp_get_missing_plugin_notice( $name, $slug ) {
	if ( ! current_user_can( 'manage_options' ) ) {
		return '';
	}
	$url = admin_url( 'plugin-install.php?s=' . $slug . '&tab=search&type=term' );
	return '<div class="evp-form-notice">'
		. '<p>' . sprintf(
			/* translators: %s: nom du plugin */
			esc_html__( 'Le plugin « %s » n\'est pas activé sur ce site.', 'events-plugin' ),
			esc_html( $name )
		) . '</p>'
		. '<p><a href="' . esc_url( $url ) . '">' . esc_html__( 'Installer / activer', 'events-plugin' ) . '</a></p>'
		. '</div>';
}

/**
 * Notice : pas d'ID de formulaire défini.
 */
function evp_get_missing_form_id_notice() {
	if ( ! current_user_can( 'manage_options' ) ) {
		return '';
	}
	return '<div class="evp-form-notice"><p>'
		. esc_html__( 'Aucun ID de formulaire défini pour cet événement.', 'events-plugin' )
		. '</p></div>';
}
