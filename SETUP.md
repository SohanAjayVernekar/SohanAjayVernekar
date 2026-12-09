# Install the profile README

1. Open or create the public profile repository `SohanAjayVernekar/SohanAjayVernekar`. If it already has a README, compare the two and keep any content you want. [GitHub’s profile README guide](https://docs.github.com/en/account-and-profile/how-tos/profile-customization/managing-your-profile-readme)
2. Place `README.md`, `banner.svg`, and the entire `assets/` folder at the root of the default branch. Preserve the file names and folder structure. Commit the files.
3. Open your profile to see the result. The banner has a compact layout for narrow screens. The centered line types once and displays immediately when reduced motion is enabled. [Your GitHub profile](https://github.com/SohanAjayVernekar)

## Personal details

The banner and project descriptions use the display name and projects from your public GitHub account. To add a LinkedIn page, public email, or résumé, find the optional contact links in `README.md`, replace the placeholders you want to use, and move those links outside the HTML comment.

To edit the banner copy, update both `banner.svg` and `assets/banner-mobile.svg`. Project links and technology names are in `README.md`.

## Enable the optional contribution snake

1. Add `.github/workflows/snake.yml` to the default branch. The static profile works with just the files listed above.
2. In the repository, open **Actions → Contribution snake → Run workflow**. Choose the default branch and run it. The workflow uses GitHub’s built-in token with repository contents write permission.
3. After the run succeeds, the generated `snake.svg` and `snake-dark.svg` will be on the dedicated `profile-snake` branch. Reserve that branch for generated assets.
4. In `README.md`, find the comment starting with `<!-- Optional contribution snake`. Delete its opening line and its closing `-->` line, leaving the heading and picture between them. Commit the change to show the animation.

The workflow refreshes the images every Monday at 03:17 UTC. To remove the snake, hide its README section and disable the workflow in Actions. [Snake generator documentation](https://github.com/Platane/snk)
