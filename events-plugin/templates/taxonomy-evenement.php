<?php
/**
 * Template de taxonomie — catégories & étiquettes d'événements.
 *
 * Surchargeable par le thème : `taxonomy-evenement_categorie.php`
 * ou `taxonomy-evenement_etiquette.php`.
 */

defined( 'ABSPATH' ) || exit;

get_header();

$term = get_queried_object();
?>

<div class="evp-archive evp-archive--taxonomy">

	<header class="evp-archive__header">
		<p class="evp-archive__eyebrow">
			<?php
			if ( $term && isset( $term->taxonomy ) && 'evenement_etiquette' === $term->taxonomy ) {
				esc_html_e( 'Étiquette', 'events-plugin' );
			} else {
				esc_html_e( 'Catégorie', 'events-plugin' );
			}
			?>
		</p>
		<h1 class="evp-archive__title"><?php single_term_title(); ?></h1>

		<?php if ( $term && ! empty( $term->description ) ) : ?>
			<div class="evp-archive__description">
				<?php echo wp_kses_post( wpautop( $term->description ) ); ?>
			</div>
		<?php endif; ?>
	</header>

	<?php if ( have_posts() ) : ?>

		<div class="evp-events evp-events--grid evp-events--cols-3">

			<?php
			while ( have_posts() ) :
				the_post();
				$post_id  = get_the_ID();
				$date     = evp_format_event_date( $post_id );
				$location = get_post_meta( $post_id, '_evp_event_location', true );
				$price    = evp_format_event_price_range( $post_id );
				?>

				<article <?php post_class( 'evp-event-card' ); ?>>
					<?php if ( has_post_thumbnail() ) : ?>
						<a class="evp-event-card__media" href="<?php the_permalink(); ?>" aria-hidden="true" tabindex="-1">
							<?php the_post_thumbnail( 'medium_large' ); ?>
						</a>
					<?php endif; ?>

					<div class="evp-event-card__body">
						<?php if ( $date ) : ?>
							<p class="evp-event-card__date">
								<span class="dashicons dashicons-calendar-alt" aria-hidden="true"></span>
								<?php echo esc_html( $date ); ?>
							</p>
						<?php endif; ?>

						<h3 class="evp-event-card__title">
							<a href="<?php the_permalink(); ?>"><?php the_title(); ?></a>
						</h3>

						<?php if ( $location ) : ?>
							<p class="evp-event-card__location">
								<span class="dashicons dashicons-location" aria-hidden="true"></span>
								<?php echo esc_html( $location ); ?>
							</p>
						<?php endif; ?>

						<?php if ( $price ) : ?>
							<p class="evp-event-card__price"><?php echo esc_html( $price ); ?></p>
						<?php endif; ?>

						<p class="evp-event-card__cta">
							<a class="evp-event-card__button" href="<?php the_permalink(); ?>">
								<?php esc_html_e( 'Voir l\'événement', 'events-plugin' ); ?>
							</a>
						</p>
					</div>
				</article>

			<?php endwhile; ?>

		</div>

		<div class="evp-archive__pagination">
			<?php the_posts_pagination(); ?>
		</div>

	<?php else : ?>

		<p class="evp-archive__empty">
			<?php esc_html_e( 'Aucun événement dans cette section pour le moment.', 'events-plugin' ); ?>
		</p>

	<?php endif; ?>

</div>

<?php
get_footer();
