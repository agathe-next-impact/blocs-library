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
 * Charge un template de taxonomie si le thème n'en fournit pas.
 *
 * @param string $template Template courant.
 * @return string
 */
function evp_load_taxonomy_template( $template ) {
	if ( is_tax( [ 'evenement_categorie', 'evenement_etiquette' ] ) ) {
		$term = get_queried_object();
		$candidates = [];
		if ( $term && ! empty( $term->taxonomy ) && ! empty( $term->slug ) ) {
			$candidates[] = 'taxonomy-' . $term->taxonomy . '-' . $term->slug . '.php';
			$candidates[] = 'taxonomy-' . $term->taxonomy . '.php';
		}
		$candidates[] = 'taxonomy-evenement.php';

		$theme_file = locate_template( $candidates );
		if ( ! $theme_file ) {
			return EVP_PLUGIN_DIR . 'templates/taxonomy-evenement.php';
		}
	}
	return $template;
}
add_filter( 'taxonomy_template', 'evp_load_taxonomy_template' );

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
 * Renvoie les tarifs d'un événement (jusqu'à 3 niveaux).
 *
 * Un tarif n'est inclus que si son montant est défini (vide = ignoré).
 * Un label vide est remplacé par un libellé par défaut.
 *
 * Rétro-compatibilité : si aucun tarif structuré n'est défini mais que
 * l'ancien champ `_evp_event_price` existe, il est renvoyé en tier 1.
 *
 * @param int $post_id ID de l'événement.
 * @return array<int, array{label:string, amount:float}>
 */
function evp_get_event_tiers( $post_id ) {
	$defaults = [
		1 => __( 'Plein tarif', 'events-plugin' ),
		2 => __( 'Tarif réduit', 'events-plugin' ),
		3 => __( 'Tarif 3', 'events-plugin' ),
	];

	$tiers = [];
	for ( $i = 1; $i <= 3; $i++ ) {
		$amount = get_post_meta( $post_id, '_evp_event_tier_' . $i . '_amount', true );
		if ( '' === $amount || null === $amount ) {
			continue;
		}
		$label = get_post_meta( $post_id, '_evp_event_tier_' . $i . '_label', true );
		if ( '' === $label ) {
			$label = $defaults[ $i ];
		}
		$tiers[] = [
			'label'  => $label,
			'amount' => (float) $amount,
		];
	}

	// Rétro-compatibilité avec l'ancien champ unique.
	if ( empty( $tiers ) ) {
		$legacy = get_post_meta( $post_id, '_evp_event_price', true );
		if ( '' !== $legacy && null !== $legacy ) {
			$tiers[] = [
				'label'  => __( 'Plein tarif', 'events-plugin' ),
				'amount' => (float) $legacy,
			];
		}
	}

	return $tiers;
}

/**
 * Helper formaté : renvoie un montant unique formaté (ou « Gratuit »).
 *
 * @param float $amount Montant brut.
 * @return string
 */
function evp_format_amount( $amount ) {
	if ( 0.0 === (float) $amount ) {
		return __( 'Gratuit', 'events-plugin' );
	}
	return number_format_i18n( (float) $amount, 2 ) . ' €';
}

/**
 * Helper formaté : prix de l'événement.
 *
 * - Aucun tarif : chaîne vide
 * - 1 tarif     : montant seul (ou « Gratuit »)
 * - Plusieurs   : montant du 1er tarif (valeur min) — utile pour un label court
 *
 * @param int $post_id ID de l'événement.
 * @return string
 */
function evp_format_event_price( $post_id ) {
	$tiers = evp_get_event_tiers( $post_id );
	if ( empty( $tiers ) ) {
		return '';
	}
	if ( 1 === count( $tiers ) ) {
		return evp_format_amount( $tiers[0]['amount'] );
	}
	$min = min( array_column( $tiers, 'amount' ) );
	return evp_format_amount( $min );
}

/**
 * Helper formaté : fourchette de prix.
 *
 * - Aucun tarif  : chaîne vide
 * - 1 tarif      : montant seul (« 25,00 € » ou « Gratuit »)
 * - Plusieurs    : « De X à Y € », ou « À partir de X € » si au moins un tarif est gratuit
 *
 * @param int $post_id ID de l'événement.
 * @return string
 */
function evp_format_event_price_range( $post_id ) {
	$tiers = evp_get_event_tiers( $post_id );
	if ( empty( $tiers ) ) {
		return '';
	}

	$amounts = array_column( $tiers, 'amount' );
	$min     = (float) min( $amounts );
	$max     = (float) max( $amounts );

	if ( 1 === count( $tiers ) || $min === $max ) {
		return evp_format_amount( $min );
	}

	if ( 0.0 === $min ) {
		return sprintf(
			/* translators: %s: montant maximum formaté */
			__( 'À partir de gratuit (jusqu\'à %s)', 'events-plugin' ),
			evp_format_amount( $max )
		);
	}

	return sprintf(
		/* translators: 1: montant min, 2: montant max */
		__( 'De %1$s à %2$s', 'events-plugin' ),
		number_format_i18n( $min, 2 ) . ' €',
		number_format_i18n( $max, 2 ) . ' €'
	);
}
