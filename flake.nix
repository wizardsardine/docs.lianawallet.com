{
  description = "ws-docs: the Liana documentation (docs.lianawallet.com), its static build and NixOS module";

  inputs.nixpkgs.url = "github:NixOS/nixpkgs/nixos-26.11";

  outputs =
    { self, nixpkgs }:
    let
      system = "x86_64-linux";
      pkgs = nixpkgs.legacyPackages.${system};
      inherit (pkgs) lib;

      src = lib.fileset.toSource {
        root = ./.;
        fileset = lib.fileset.unions [
          ./package.json
          ./pnpm-lock.yaml
          ./next.config.mjs
          ./source.config.ts
          ./tsconfig.json
          ./postcss.config.mjs
          ./hosting.config.mjs
          ./scripts/hosting-output.mjs
          ./scripts/write-htaccess.mjs
          ./scripts/write-nginx.mjs
          ./content
          ./public
          ./src
        ];
      };
      ws-docs = import ./nix/package.nix {
        inherit pkgs src;
        commit = self.rev or self.dirtyRev or "unknown";
      };
    in
    {
      packages.${system} = {
        inherit ws-docs;
        default = ws-docs;
      };

      nixosModules.ws-docs = import ./nix/module.nix { inherit self; };
    };
}
