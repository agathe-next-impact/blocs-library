<?php
/**
 * Rendu serveur du bloc « Liste d'événements ».
 *
 * @var array $attributes
 * @var string $content
 * @var WP_Block $block
 */

defined( 'ABSPATH' ) || exit;

$layout       = $attributes['layout'] ?? 'grid';
$columns      = (int) ( $attributes['columns'] ?? 3 );
$number       = (int) ( $attributes['number'] ?? 6 );
$time_filter  = $attributes['timeFilter'] ?? 'upcoming';
$order        = ( ( $attributes['order'] ?? 'ASC' ) === 'DESC' ) ? 'DESC' : 'ASC';
$category     = $attributes['category'] ?? '';
$show_image   = ! empty( $attributes['showImage'] );
$show_excerpt = ! empty( $attributes['showExcerpt'] );
$show_date    = ! empty( $attributes['showDate'] );
$show_loc     = ! empty( $attributes['showLocation'] );
$show_price   = ! empty( $attributes['showPrice'] );
$show_terms   = ! empty( $attributes['showTerms'] );
$show_button  = ! empty( $attributes['showButton'] );
$button_label = $attributes['buttonLabel'] ?? __( 'Voir l\'événement', 'events-plugin' );
$tag          = $attributes['tag'] ?? '';

$today = current_time( 'Y-m-d' );

$meta_query = [
	[
		'key'     => '_evp_event_date',
		'compare' => 'EXISTS',
	],
];

if ( 'upcoming' === $time_filter ) {
	$meta_query[] = [
		'key'     => '_evp_event_date',
		'value'   => $today,
		'compare' => '>=',
		'type'    => 'DATE',
	];
} elseif ( 'past' === $time_filter ) {
	$meta_query[] = [
		'key'     => '_evp_event_date',
		'value'   => $today,
		'compare' => '<',
		'type'    => 'DATE',
	];
}

$query_args = [
	'post_type'      => 'evenement',
	'posts_per_page' => $number,
	'post_status'    => 'publish',
	'meta_key'       => '_evp_event_date',
	'orderby'        => 'meta_value',
	'order'          => $order,
	'meta_query'     => $meta_query,
];

$tax_query = [];
if ( ! empty( $category ) ) {
	$tax_query[] = [
		'taxonomy' => 'evenement_categorie',
		'field'    => 'term_id',
		'terms'    => (int) $category,
	];
}
if ( ! empty( $tag ) ) {
	$tax_query[] = [
		'taxonomy' => 'evenement_etiquette',
		'field'    => 'term_id',
		'terms'    => (int) $tag,
	];
}
if ( ! empty( $tax_query ) ) {
	if ( count( $tax_query ) > 1 ) {
		$tax_query['relation'] = 'AND';
	}
	$query_args['tax_query'] = $tax_query;
}

$query = new WP_Query( $query_args );

$wrapper_classes = [ 'evp-events', 'evp-events--' . $layout ];
if ( 'grid' === $layout ) {
	$wrapper_classes[] = 'evp-events--cols-' . max( 1, min( 4, $columns ) );
}

$wrapper_attributes = get_block_wrapper_attributes( [ 'class' => implode( ' ', $wrapper_classes ) ] );

if ( ! $query->have_posts() ) {
	echo '<div ' . $wrapper_attributes . '>';
	echo '<p class="evp-events__empty">' . esc_html__( 'Aucun événement à afficher.', 'events-plugin' ) . '</p>';
	echo '</div>';
	return;
}

echo '<div ' . $wrapper_attributes . '>';

while ( $query->have_posts() ) {
	$query->the_post();
	$post_id = get_the_ID();

	$date_str = evp_format_event_date( $post_id );
	$time_str = get_post_meta( $post_id, '_evp_event_time', true );
	$location = get_post_meta( $post_id, '_evp_event_location', true );
	$price    = evp_format_event_price_range( $post_id );

	?>
	<article class="evp-event-card">
		<?php if ( $show_image && has_post_thumbnail() ) : ?>
			<a class="evp-event-card__media" href="<?php the_permalink(); ?>" aria-hidden="true" tabindex="-1">
				<?php the_post_thumbnail( 'medium_large' ); ?>
			</a>
		<?php endif; ?>

		<div class="evp-event-card__body">
			<?php
			if ( $show_terms ) {
				$card_cats = get_the_terms( $post_id, 'evenement_categorie' );
				$card_tags = get_the_terms( $post_id, 'evenement_etiquette' );
				if ( ( $card_cats && ! is_wp_error( $card_cats ) ) || ( $card_tags && ! is_wp_error( $card_tags ) ) ) :
					?>
					<ul class="evp-event-card__terms">
						<?php
						if ( $card_cats && ! is_wp_error( $card_cats ) ) {
							foreach ( $card_cats as $term ) {
								printf(
									'<li class="evp-term evp-term--cat"><a href="%1$s">%2$s</a></li>',
									esc_url( get_term_link( $term ) ),
									esc_html( $term->name )
								);
							}
						}
						if ( $card_tags && ! is_wp_error( $card_tags ) ) {
							foreach ( $card_tags as $term ) {
								printf(
									'<li class="evp-term evp-term--tag"><a href="%1$s">#%2$s</a></li>',
									esc_url( get_term_link( $term ) ),
									esc_html( $term->name )
								);
							}
						}
						?>
					</ul>
					<?php
				endif;
			}
			?>

			<?php if ( $show_date && $date_str ) : ?>
				<p class="evp-event-card__date">
					<span class="dashicons dashicons-calendar-alt" aria-hidden="true"></span>
					<?php echo esc_html( $date_str ); ?>
					<?php if ( $time_str ) : ?>
						<span class="evp-event-card__time"> · <?php echo esc_html( $time_str ); ?></span>
					<?php endif; ?>
				</p>
			<?php endif; ?>

			<h3 class="evp-event-card__title">
				<a href="<?php the_permalink(); ?>"><?php the_title(); ?></a>
			</h3>

			<?php if ( $show_loc && $location ) : ?>
				<p class="evp-event-card__location">
					<span class="dashicons dashicons-location" aria-hidden="true"></span>
					<?php echo esc_html( $location ); ?>
				</p>
			<?php endif; ?>

			<?php if ( $show_price && $price ) : ?>
				<p class="evp-event-card__price"><?php echo esc_html( $price ); ?></p>
			<?php endif; ?>

			<?php if ( $show_excerpt && has_excerpt() ) : ?>
				<div class="evp-event-card__excerpt"><?php the_excerpt(); ?></div>
			<?php endif; ?>

			<?php if ( $show_button ) : ?>
				<p class="evp-event-card__cta">
					<a class="evp-event-card__button" href="<?php the_permalink(); ?>">
						<?php echo esc_html( $button_label ); ?>
					</a>
				</p>
			<?php endif; ?>
		</div>
	</article>
	<?php
}

wp_reset_postdata();

echo '</div>';
