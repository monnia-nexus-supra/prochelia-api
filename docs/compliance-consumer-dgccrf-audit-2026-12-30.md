# BELYBUZ — audit de conformité consommateurs et DGCCRF
Date de cadrage : 30 décembre 2026
Périmètre : plateforme numérique de mise en relation / services, parcours de réservation ou mission, profils de prestataires, avis, paiements et réclamations.
Statut : matrice d'exigences et plan de vérification — ce document ne constitue pas une attestation juridique ni une preuve que les contrôles sont déjà déployés.

## 1. Décision de conformité
Ne pas ouvrir les parcours B2C au public tant que les exigences applicables ci-dessous ne sont pas prouvées sur le parcours réel (desktop/mobile), avec tests automatisés et preuves datées. Distinguer systématiquement :
- BELYBUZ, opérateur de la plateforme et de l'intermédiation ;
- le prestataire/vendeur qui conclut et exécute la prestation ;
- le client consommateur, le client professionnel et, si admis, l'offreur particulier.
Ne jamais présenter la plateforme comme vendeur, employeur, assureur ou garant d'une prestation si les contrats et le fonctionnement réel ne le justifient pas.

## 2. Obligations DGCCRF / Code de la consommation — contrôles à implémenter ou à prouver

### 2.1 Transparence de la place de marché — Code conso L.111-7 et D.111-8
- Publier une rubrique « Fonctionnement de la plateforme » directement et facilement accessible depuis toutes les pages, sans connexion.
- Expliquer le service d'intermédiation, les contrats conclus et l'identité/qualité des parties.
- Indiquer si les offreurs sont professionnels ou consommateurs/non-professionnels ; rendre ce statut visible sur chaque offre.
- Expliquer les principaux paramètres de classement et leur ordre d'importance ; signaler les rémunérations, liens contractuels ou capitalistiques qui influencent le classement.
- Décrire les frais de mise en relation et services additionnels, leur payeur et leur mode de calcul.
- Décrire les moyens de paiement et préciser si la transaction est gérée par un prestataire de paiement tiers.
- Décrire assurances/garanties réellement proposées et le rôle exact de BELYBUZ dans le règlement des litiges.
- Conserver une version datée de ces informations et leur preuve d'affichage.

### 2.2 Identité et traçabilité des prestataires — DSA, article 30 (si BELYBUZ permet aux consommateurs de conclure à distance avec des professionnels)
- Avant activation d'un compte professionnel : collecter et vérifier les informations légalement requises (identité/raison sociale, adresse, téléphone, email, document ou moyen d'identification, compte de paiement et déclaration de conformité/engagement).
- Mettre en place un statut « vérification en attente / vérifié / refusé / suspendu » ; empêcher la publication et les transactions tant que les contrôles requis ne sont pas achevés.
- Afficher les informations professionnelles obligatoires aux consommateurs et permettre leur mise à jour.
- Prévoir une procédure de contrôle aléatoire, de signalement et de suspension ; journaliser les décisions et motifs.
- Ne pas collecter davantage de pièces d'identité que nécessaire ; définir accès restreint, durée de conservation et suppression.

### 2.3 Prix, commissions et frais — Code conso L.111-1 et règles d'information sur les prix
- Afficher les prix en euros TTC lorsqu'un prix TTC doit être présenté au consommateur.
- Avant engagement, détailler prix de la prestation, frais de plateforme, frais additionnels, taxes éventuelles, remises et total à payer.
- Si le prix ne peut être déterminé à l'avance, afficher clairement son mode de calcul et les éléments qui peuvent le faire varier.
- Ne jamais ajouter une option payante par défaut ou une case pré-cochée.
- Montrer séparément la rémunération/commission du prestataire et celle de la plateforme dans les espaces professionnels ; fournir au consommateur un total sans frais cachés.
- Bloquer la validation si le total ou les frais sont inconnus/incohérents.

### 2.4 Commande et paiement à distance — Code conso L.221-5, L.221-13 et L.221-14
- Présenter avant validation les caractéristiques essentielles, le prix total, les frais, le calendrier/délai d'exécution, la durée et les conditions importantes.
- Ajouter un écran de récapitulatif permettant de corriger les erreurs.
- Utiliser un bouton final libellé « commande avec obligation de paiement » ou formulation équivalente, claire et non ambiguë.
- Interdire options payantes pré-cochées et consentements groupés.
- Envoyer sans délai une confirmation du contrat et les informations obligatoires sur support durable (email/PDF téléchargeable), avec horodatage et version des CGV.
- Conserver la preuve du récapitulatif, de l'acceptation, de la version contractuelle, du prix et du consentement.

### 2.5 Rétractation — contrats B2C à distance
- Prévoir le délai légal de 14 jours lorsque le droit s'applique et un formulaire type accessible.
- Pour une prestation devant commencer avant la fin du délai, recueillir une demande expresse distincte du consommateur ; expliquer les conséquences et les éventuels montants dus.
- Gérer correctement les exceptions légales (notamment service pleinement exécuté sous conditions légales, dates/loisirs à date déterminée et autres exceptions applicables) sans exclusion générale abusive.
- Afficher le point de départ, la procédure, l'adresse/contact, les modalités de remboursement et le statut de la demande.
- Tester les cas « rétractation avant début », « exécution partielle avec demande expresse », « service entièrement exécuté avec consentement/renonciation valides », et « exception applicable ».
- Ne jamais écrire « aucun remboursement » comme règle générale.

### 2.6 Réclamations, médiation et litiges
- Mettre en place un canal de réclamation accessible, gratuit, traçable et utilisable sans friction ; accusé de réception, numéro de dossier, délai indicatif, pièces jointes, suivi et réponse motivée.
- Identifier qui est le cocontractant du consommateur pour chaque transaction. Le médiateur compétent dépend du professionnel contractant ; ne pas afficher le médiateur de BELYBUZ comme couvrant automatiquement les prestataires tiers.
- Chaque professionnel qui contracte avec des consommateurs doit désigner un médiateur de la consommation référencé et publier son nom, coordonnées et site internet sur son site/CGV/documents, selon les règles applicables.
- Si BELYBUZ contracte directement avec le consommateur, BELYBUZ doit également désigner son propre médiateur compétent et afficher ses coordonnées.
- Expliquer le rôle de la plateforme dans le règlement des litiges, les délais de réclamation préalable et les possibilités de médiation.
- Ne jamais inventer un médiateur : les informations nominatives restent à fournir et à vérifier par l'entreprise.

### 2.7 Avis et notes — Code conso L.111-7-2 et D.111-9/D.111-10
- Indiquer si les avis sont contrôlés et décrire les principales caractéristiques du contrôle.
- Afficher date de publication et date de l'expérience ; expliquer les critères de classement, incluant l'ordre chronologique.
- Préciser s'il existe une contrepartie en échange d'un avis, ainsi que le délai maximal de publication et de conservation.
- Motiver le rejet d'un avis non publié ; garder une piste d'audit des modifications, signalements et modérations.
- Ne jamais acheter, fabriquer, supprimer sélectivement ou présenter comme vérifiés des avis qui ne le sont pas.

### 2.8 Identité du site et documents contractuels
- Mentions légales accessibles : identité exacte de l'éditeur, forme, adresse, contact, immatriculation, directeur de publication, hébergeur et informations professionnelles applicables.
- CGU plateforme distinctes des CGV/contrats de prestation ; préciser les rôles, responsabilités, suspension, annulation, paiement, commission, litiges et propriété intellectuelle.
- Politique de confidentialité, politique cookies, durées de conservation, sous-traitants, droits des personnes et contact.
- Les documents doivent correspondre au fonctionnement réel et être versionnés ; pas de texte générique copié ni de coordonnées fictives.

## 3. RGPD et cookies — contrôles liés au parcours consommateur
- Cartographier finalités, bases légales, données, destinataires, sous-traitants, transferts et durées.
- Consentement préalable pour les traceurs non exemptés ; refus aussi simple que l'acceptation ; retrait permanent accessible.
- Séparer consentements contractuels, marketing, cookies et démarrage anticipé du service.
- Minimisation des données, contrôle d'accès, chiffrement, journalisation, demandes d'accès/effacement/portabilité et gestion des violations.
- Définir une durée de conservation distincte pour justificatifs prestataires, pièces KYC, factures, conversations, avis, réclamations et preuves de consentement.

## 4. Fiscalité des plateformes — DAC7 et obligations déclaratives (à qualifier)
- Déterminer si les activités et vendeurs entrent dans le champ de la directive DAC7 et des obligations françaises de déclaration des opérateurs de plateforme.
- Si applicable : processus d'identification des vendeurs, collecte des données fiscales, diligence raisonnable, information des vendeurs, déclaration annuelle et conservation des preuves.
- Ne pas considérer le KYC du prestataire de paiement comme remplaçant automatiquement les obligations fiscales de l'opérateur.

## 5. Parcours BELYBUZ à tester
1. Inscription et qualification client particulier / professionnel.
2. Inscription prestataire, vérification et publication de l'offre.
3. Recherche, filtres, classement et transparence des résultats sponsorisés.
4. Fiche offre, prix TTC, frais, identité/statut de l'offreur.
5. Devis, panier, récapitulatif, correction, commande et paiement Sandbox.
6. Confirmation durable, facture/reçu et preuve contractuelle.
7. Annulation, rétractation, remboursement et exécution anticipée.
8. Réclamation, litige, médiation, avis et modération.
9. Résiliation d'abonnement, renouvellement et prélèvements récurrents si proposés.
10. Accès, rectification, effacement, export et suppression du compte.
11. Contrôles administrateur : prestataire suspendu, offre illicite, signalement, audit et conservation de preuve.
12. Vérification mobile, accessibilité et parcours sans compte pour les informations légales.

## 6. Tests d'acceptation bloquants
- Aucun checkout B2C sans identité/statut de l'offreur et informations précontractuelles.
- Aucun paiement si total TTC, frais, délai ou cocontractant ne sont pas déterminés/affichés.
- Aucun bouton de paiement ambigu ; aucune option payante pré-cochée.
- Aucun démarrage anticipé de prestation sans consentement exprès distinct et preuve horodatée.
- Aucun médiateur fictif ou générique affiché pour un tiers.
- Aucun avis sans affichage des informations réglementaires associées.
- Rubrique place de marché accessible depuis toutes les pages, sans connexion.
- Aucun prestataire professionnel non vérifié publié/transactionnel lorsque les vérifications DSA s'appliquent.
- Les pages et preuves sont versionnées, horodatées et exportables.

## 7. Informations de l'entreprise à faire confirmer avant publication
Les éléments suivants ne doivent pas être inventés ni renseignés par défaut :
- Dénomination sociale exacte, forme, adresse du siège, SIREN/SIRET, RCS/RNE et TVA intracommunautaire le cas échéant.
- Directeur de publication et coordonnées de contact.
- Hébergeur exact et coordonnées.
- Rôle contractuel précis de BELYBUZ pour chaque univers (intermédiaire, prestataire direct, éditeur, organisateur, vendeur).
- Liste des services/biens, catégories et éventuelles activités réglementées.
- Politique de commission, frais, abonnements et modalités de paiement.
- Médiateur choisi par BELYBUZ et médiateurs de chaque prestataire contractant avec des consommateurs.
- Régime fiscal/DAC7 applicable, expert-comptable et obligations de facturation.
- Assurances réellement souscrites et périmètre de couverture.

## 8. Sources officielles de référence
- Code de la consommation, information des places de marché (L.111-7) : https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000049914996
- Code de la consommation, informations détaillées de la place de marché (D.111-8) : https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000049914996
- DGCCRF, information sur les prix : https://www.economie.gouv.fr/dgccrf/les-fiches-pratiques/linformation-sur-les-prix
- DGCCRF, e-commerce et consommateurs : https://www.economie.gouv.fr/dgccrf/les-fiches-pratiques/e-commerce-les-regles-entre-professionnels-et-consommateurs
- DGCCRF, obligations du professionnel en médiation : https://www.economie.gouv.fr/mediation-conso/vous-etes-un-professionnel/vos-principales-obligations-0
- Code de la consommation, avis en ligne (L.111-7-2) : https://www.legifrance.gouv.fr/codes/section_lc/LEGITEXT000006069565/LEGISCTA000032220901/
- Règlement (UE) 2022/2065, article 30 — traçabilité des professionnels : https://eur-lex.europa.eu/eli/reg/2022/2065
- À compléter lors de la qualification : sources officielles DGFiP/DAC7, CNIL et obligations sectorielles propres à chaque univers.

## 9. Conditions de levée du blocage de lancement
Le statut « conforme DGCCRF » ne peut être accordé qu'après :
- qualification juridique du modèle et des cocontractants par conseil compétent ;
- complétion des données d'entreprise et médiateurs ;
- implémentation des écrans et documents réellement applicables ;
- tests automatisés et tests manuels de bout en bout ;
- vérification des preuves, journaux et exports ;
- revue finale datée et validation expresse du responsable légal.
