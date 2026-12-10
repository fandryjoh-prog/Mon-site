# John.F — site vitrine

Site statique (HTML, CSS, JavaScript sans dépendance) de Fandresena Jaona Rabenandrasana :
assistant virtuel spécialisé dans le voyage et concepteur audiovisuel.

## Pages

| Fichier | Contenu |
|---|---|
| `index.html` | Accueil : présentation, récit animé au défilement (voyage puis audiovisuel), les 4 pôles |
| `services.html` | Toutes les offres, pour qui, ce qui est livré, formats de collaboration, FAQ |
| `realisations.html` | Les 5 émissions GTV, les 3 outils web, le parcours filtrable |
| `a-propos.html` | Parcours, langues, valeurs, outils |
| `contact.html` | Coordonnées et formulaire (envoi par e-mail via FormSubmit) |
| `merci.html` | Page affichée après l'envoi du formulaire |
| `404.html` | Page introuvable |
| `mentions-legales.html` | Mentions légales et politique de confidentialité |
| `en/` | Version anglaise de toutes les pages (bouton FR / EN dans l'en-tête) |

Autres éléments : bouton WhatsApp flottant sur toutes les pages, CV téléchargeable
(`assets/cv/`), image d'aperçu pour les partages (`assets/og-image.png` et `og-image-en.png`),
données structurées Google (balise JSON-LD dans `index.html`).

Autres : `css/style.css` (styles communs), `js/main.js` (animations), `assets/` (images, favicon),
`_headers` (cache et sécurité Netlify), `robots.txt`, `sitemap.xml`.

## Mettre sur GitHub

```bash
cd johnf-site
git init
git add .
git commit -m "Site vitrine John.F"
git branch -M main
git remote add origin https://github.com/<votre-compte>/johnf-site.git
git push -u origin main
```

## Déployer sur Netlify depuis GitHub

1. Netlify → *Add new site* → *Import an existing project* → GitHub → choisir le dépôt.
2. Build command : laisser vide. Publish directory : `.` (la racine).
3. Chaque `git push` met le site à jour automatiquement.

Le formulaire de contact envoie chaque message directement à **fandry.joh@gmail.com**
grâce au service gratuit FormSubmit (aucune configuration côté hébergeur).
Au tout premier envoi, FormSubmit envoie un e-mail d'activation à cette adresse :
cliquer une seule fois sur *Activate Form*. Ensuite, tous les messages arrivent dans la boîte de réception.
Pour changer d'adresse, modifier l'attribut `action` du formulaire dans `contact.html`.

## Modifier le contenu

Les pages sont générées par `build.py` (non publié dans ce dépôt, conservé à part).
Si vous modifiez directement un fichier `.html` français, pensez à modifier aussi
sa copie anglaise dans `en/`.

- Les textes sont directement dans chaque fichier `.html`.
- Les couleurs sont regroupées en haut de `css/style.css` (bloc `:root`).
- Si l'adresse du site change, la remplacer dans `sitemap.xml`, `robots.txt` et les balises `og:url`.
- Les animations respectent le réglage « réduire les animations » du système.

## Photos

Toutes les photos sont de vraies photographies Unsplash (licence gratuite, usage commercial autorisé), sans aucune personne. Elles sont chargées par lien direct.

Diaporama Assist (assistant virtuel voyage) : 1stUe3Hz69c (Eugene Chystiakov), i7CK4x3WbqU (Denise Jans), 9qQTUYm4ss4 (JESHOOTS.COM), yPSbirjJWzs (Graphic Node), BeVGrXEktIk (Petr Macháček), LVA3S6isNYQ (CardMapr.nl), KB9r_hTzyeQ (Johny Goerend), KHiSPpwki20 (Swello), QStz1IM5eSg (Taylor Beach), Cg3fyYZMQ58 (Global Residence Index).

Diaporama Concept (audiovisuel) : QeCQ16nTvao (Jason Hu), _HL4zktciVg (Keagan Henman), ZEhkny-7w1c (Voyage Pro), na8R4tWL73I (Jakub Żerdzicki), g4m3q3FFK8s (Samuel Ramos), N10auyEVst8 (ShareGrid), 0qLXyEKKPMM (Jakob Owens), 5UdK_9tZIaY (TheRegisti).

Adresse de chaque photo : https://unsplash.com/photos/<référence>
