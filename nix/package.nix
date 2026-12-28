# The static site in site/, as `pnpm build` writes out/, and the nginx config of its server block in
# nginx.conf (scripts/write-nginx.mjs).
{
  pkgs,
  src,
  commit,
}:
let
  inherit (pkgs) lib;

  # nixpkgs 26.11 has no pnpm 9 any more: pnpm 10 reads the same lockfile.
  pnpm = pkgs.pnpm_10;
  # The slim build is in the binary cache, the full one is built from source.
  nodejs = pkgs.nodejs-slim_22;

in
pkgs.stdenvNoCC.mkDerivation (finalAttrs: {
  pname = "ws-docs";
  version = (lib.importJSON ../package.json).version;
  inherit src;

  pnpmDeps = pkgs.fetchPnpmDeps {
    inherit (finalAttrs) pname version src;
    inherit pnpm;
    fetcherVersion = 5;
    hash = "sha256-MttHJ23FIe2UIKo8WOyRHI4FPl5OIStIF/vgNq+9LZc=";
  };

  nativeBuildInputs = [
    nodejs
    pnpm
    pkgs.pnpmConfigHook
  ];

  env.NEXT_TELEMETRY_DISABLED = "1";
  # For the legal bar. The module serves the same one at /commit.txt.
  env.DOCS_COMMIT = commit;
  passthru = { inherit commit; };

  # The hook installs with --ignore-scripts: the package's own postinstall runs here.
  buildPhase = ''
    runHook preBuild
    pnpm run postinstall
    pnpm build
    node scripts/write-nginx.mjs > nginx.conf
    runHook postBuild
  '';

  installPhase = ''
    runHook preInstall
    mkdir $out
    cp -r out $out/site
    # nginx does not read it.
    rm $out/site/.htaccess
    cp nginx.conf $out/nginx.conf
    runHook postInstall
  '';
})
