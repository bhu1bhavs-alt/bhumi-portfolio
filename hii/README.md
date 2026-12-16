# Bhumi Bhavsar · Portfolio

Extract the complete ZIP before running the site.

- Windows with Python 3 installed — double-click Start-Windows.bat, then keep the terminal open.
- macOS or Linux — run `python3 serve.py` from this folder.
- VS Code — open this folder and use Live Server on index.html.

The preview launcher serves this folder on your computer only. Stop it with Ctrl+C. Opening index.html directly may block the Three.js module. No npm install or API keys are needed.

## Editing

- index.html contains all text, contact links, six projects and ten credentials. Smart Lost & Found is the rover project. Hisab is labeled as a concept. The five SVG illustrations are project covers. The robot photo shows the prototype.
- hero.css controls the five glass sections and face mask over media/hero-studio.webp. Use a centered 4:3 photo with matching framing if you change it.
- motion.js controls the opening 00–100 animation, scroll effects, dialogs and mobile navigation. The counter is a timed intro. Opening a section link or using reduced motion skips the intro.
- scene.js uses locally bundled Three.js for particles, camera motion and pointer response. CSS handles the portrait split and perspective gallery. Without WebGL the page still works.
- style.css and motion.css control the remaining presentation. Assets and licenses are under media and vendor.

To deploy as a static site, copy index.html, the CSS and JS files, media and vendor to the web root. Check personal details and certificate IDs before sharing publicly. The two project demos and social links require internet access.

## VS Code
Open the extracted Bhumi-Portfolio folder. Install the Live Server extension if needed, right-click index.html and select Open with Live Server. No build step is required.

The original resume PDF is in media/Bhumi-Bhavsar-Resume.pdf. It includes contact details. The contact form opens a draft in the visitor's email app. It does not have a mail server. Skill cards and tech logos are in index.html. Devicon 2.17 icons are bundled under vendor/icons with their license.

## Glass and glow
- panels.js renders five independent canvas pieces. Their reflections, smoke and portrait are cached on resize. Pointer movement tilts the pieces. Scroll to separate them.
- light.js draws the fading cursor trails and controls the spring motion of the About badge. Drag the card sideways, then release.
- scene.js renders layered glow particles with Three.js. light.css styles the highlights and protects the portrait from bright particle centers.
- To reduce motion, turn on reduced motion in the operating system. A mouse or trackpad is best for the pointer effect.
