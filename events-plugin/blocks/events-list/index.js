/**
 * Bloc Gutenberg — Liste d'événements
 * Vanilla JS, sans build step.
 */
( function () {
	const { registerBlockType } = wp.blocks;
	const { InspectorControls, useBlockProps } = wp.blockEditor;
	const {
		PanelBody,
		SelectControl,
		RangeControl,
		ToggleControl,
		TextControl,
		Placeholder,
		Spinner,
	} = wp.components;
	const { createElement: el, Fragment, useState, useEffect } = wp.element;
	const { __ } = wp.i18n;
	const apiFetch = wp.apiFetch;
	const { addQueryArgs } = wp.url;

	registerBlockType( 'studio/events-list', {
		edit: function ( props ) {
			const { attributes, setAttributes } = props;
			const {
				layout,
				columns,
				number,
				timeFilter,
				order,
				category,
				tag,
				showImage,
				showExcerpt,
				showDate,
				showLocation,
				showPrice,
				showTerms,
				showButton,
				buttonLabel,
			} = attributes;

			const [ events, setEvents ] = useState( null );
			const [ loading, setLoading ] = useState( true );
			const [ categories, setCategories ] = useState( [] );
			const [ tags, setTags ] = useState( [] );

			// Charger la liste des catégories et des étiquettes.
			useEffect( function () {
				apiFetch( {
					path: addQueryArgs( '/wp/v2/evenement_categorie', { per_page: 100 } ),
				} )
					.then( function ( cats ) {
						setCategories( cats || [] );
					} )
					.catch( function () {
						setCategories( [] );
					} );

				apiFetch( {
					path: addQueryArgs( '/wp/v2/evenement_etiquette', { per_page: 100 } ),
				} )
					.then( function ( t ) {
						setTags( t || [] );
					} )
					.catch( function () {
						setTags( [] );
					} );
			}, [] );

			// Charger les événements à chaque changement d'attributs pertinents.
			useEffect( function () {
				setLoading( true );
				const args = {
					per_page: number,
					_embed: true,
					orderby: 'meta_value',
					meta_key: '_evp_event_date',
					order: order,
				};
				if ( category ) {
					args.evenement_categorie = category;
				}
				if ( tag ) {
					args.evenement_etiquette = tag;
				}
				apiFetch( {
					path: addQueryArgs( '/wp/v2/evenement', args ),
				} )
					.then( function ( data ) {
						setEvents( data || [] );
						setLoading( false );
					} )
					.catch( function () {
						setEvents( [] );
						setLoading( false );
					} );
			}, [ number, order, category, tag ] );

			const blockProps = useBlockProps( {
				className:
					'evp-events evp-events--' +
					layout +
					( layout === 'grid' ? ' evp-events--cols-' + columns : '' ),
			} );

			const inspector = el(
				InspectorControls,
				null,
				el(
					PanelBody,
					{ title: __( 'Affichage', 'events-plugin' ), initialOpen: true },
					el( SelectControl, {
						label: __( 'Disposition', 'events-plugin' ),
						value: layout,
						options: [
							{ label: __( 'Grille', 'events-plugin' ), value: 'grid' },
							{ label: __( 'Liste', 'events-plugin' ), value: 'list' },
						],
						onChange: function ( v ) {
							setAttributes( { layout: v } );
						},
					} ),
					layout === 'grid' &&
						el( RangeControl, {
							label: __( 'Nombre de colonnes', 'events-plugin' ),
							value: columns,
							min: 1,
							max: 4,
							onChange: function ( v ) {
								setAttributes( { columns: v } );
							},
						} ),
					el( RangeControl, {
						label: __( 'Nombre d\'événements', 'events-plugin' ),
						value: number,
						min: 1,
						max: 24,
						onChange: function ( v ) {
							setAttributes( { number: v } );
						},
					} )
				),
				el(
					PanelBody,
					{ title: __( 'Filtre & tri', 'events-plugin' ), initialOpen: true },
					el( SelectControl, {
						label: __( 'Période', 'events-plugin' ),
						value: timeFilter,
						options: [
							{ label: __( 'À venir', 'events-plugin' ), value: 'upcoming' },
							{ label: __( 'Passés', 'events-plugin' ), value: 'past' },
							{ label: __( 'Tous', 'events-plugin' ), value: 'all' },
						],
						onChange: function ( v ) {
							setAttributes( { timeFilter: v } );
						},
					} ),
					el( SelectControl, {
						label: __( 'Ordre', 'events-plugin' ),
						value: order,
						options: [
							{ label: __( 'Date croissante', 'events-plugin' ), value: 'ASC' },
							{ label: __( 'Date décroissante', 'events-plugin' ), value: 'DESC' },
						],
						onChange: function ( v ) {
							setAttributes( { order: v } );
						},
					} ),
					el( SelectControl, {
						label: __( 'Catégorie', 'events-plugin' ),
						value: category,
						options: [ { label: __( 'Toutes', 'events-plugin' ), value: '' } ].concat(
							categories.map( function ( c ) {
								return { label: c.name, value: String( c.id ) };
							} )
						),
						onChange: function ( v ) {
							setAttributes( { category: v } );
						},
					} ),
					el( SelectControl, {
						label: __( 'Étiquette', 'events-plugin' ),
						value: tag,
						options: [ { label: __( 'Toutes', 'events-plugin' ), value: '' } ].concat(
							tags.map( function ( t ) {
								return { label: t.name, value: String( t.id ) };
							} )
						),
						onChange: function ( v ) {
							setAttributes( { tag: v } );
						},
					} )
				),
				el(
					PanelBody,
					{ title: __( 'Contenu des cartes', 'events-plugin' ), initialOpen: false },
					el( ToggleControl, {
						label: __( 'Afficher l\'image', 'events-plugin' ),
						checked: showImage,
						onChange: function ( v ) {
							setAttributes( { showImage: v } );
						},
					} ),
					el( ToggleControl, {
						label: __( 'Afficher la date', 'events-plugin' ),
						checked: showDate,
						onChange: function ( v ) {
							setAttributes( { showDate: v } );
						},
					} ),
					el( ToggleControl, {
						label: __( 'Afficher le lieu', 'events-plugin' ),
						checked: showLocation,
						onChange: function ( v ) {
							setAttributes( { showLocation: v } );
						},
					} ),
					el( ToggleControl, {
						label: __( 'Afficher le prix', 'events-plugin' ),
						checked: showPrice,
						onChange: function ( v ) {
							setAttributes( { showPrice: v } );
						},
					} ),
					el( ToggleControl, {
						label: __( 'Afficher l\'extrait', 'events-plugin' ),
						checked: showExcerpt,
						onChange: function ( v ) {
							setAttributes( { showExcerpt: v } );
						},
					} ),
					el( ToggleControl, {
						label: __( 'Afficher les catégories et étiquettes', 'events-plugin' ),
						checked: showTerms,
						onChange: function ( v ) {
							setAttributes( { showTerms: v } );
						},
					} ),
					el( ToggleControl, {
						label: __( 'Afficher le bouton', 'events-plugin' ),
						checked: showButton,
						onChange: function ( v ) {
							setAttributes( { showButton: v } );
						},
					} ),
					showButton &&
						el( TextControl, {
							label: __( 'Libellé du bouton', 'events-plugin' ),
							value: buttonLabel,
							onChange: function ( v ) {
								setAttributes( { buttonLabel: v } );
							},
						} )
				)
			);

			// Aperçu éditeur.
			let preview;
			if ( loading ) {
				preview = el(
					Placeholder,
					{ icon: 'calendar-alt', label: __( 'Liste d\'événements', 'events-plugin' ) },
					el( Spinner )
				);
			} else if ( ! events || events.length === 0 ) {
				preview = el(
					Placeholder,
					{ icon: 'calendar-alt', label: __( 'Liste d\'événements', 'events-plugin' ) },
					el(
						'p',
						null,
						__(
							'Aucun événement à afficher pour l\'instant. Créez votre premier événement dans Événements → Ajouter.',
							'events-plugin'
						)
					)
				);
			} else {
				const cards = events.map( function ( e ) {
					const title = ( e.title && e.title.rendered ) || __( '(Sans titre)', 'events-plugin' );
					const excerpt = ( e.excerpt && e.excerpt.rendered ) || '';
					let img = '';
					if (
						showImage &&
						e._embedded &&
						e._embedded[ 'wp:featuredmedia' ] &&
						e._embedded[ 'wp:featuredmedia' ][ 0 ]
					) {
						const media = e._embedded[ 'wp:featuredmedia' ][ 0 ];
						img = ( media.media_details && media.media_details.sizes && media.media_details.sizes.medium && media.media_details.sizes.medium.source_url ) ||
							media.source_url ||
							'';
					}

					return el(
						'article',
						{ className: 'evp-event-card', key: e.id },
						img &&
							el(
								'div',
								{ className: 'evp-event-card__media' },
								el( 'img', { src: img, alt: '' } )
							),
						el(
							'div',
							{ className: 'evp-event-card__body' },
							el(
								'h3',
								{ className: 'evp-event-card__title' },
								el( 'span', { dangerouslySetInnerHTML: { __html: title } } )
							),
							showExcerpt && excerpt &&
								el( 'div', {
									className: 'evp-event-card__excerpt',
									dangerouslySetInnerHTML: { __html: excerpt },
								} ),
							showButton &&
								el(
									'span',
									{ className: 'evp-event-card__button' },
									buttonLabel || __( 'Voir l\'événement', 'events-plugin' )
								)
						)
					);
				} );
				preview = el( 'div', { className: 'evp-events-preview' }, cards );
			}

			return el( Fragment, null, inspector, el( 'div', blockProps, preview ) );
		},

		save: function () {
			// Rendu côté serveur.
			return null;
		},
	} );
} )();
