{ self }:
{
  config,
  lib,
  pkgs,
  ...
}:
let
  cfg = config.services.ws-docs;
in
{
  options.services.ws-docs = {
    enable = lib.mkEnableOption "the Liana documentation, served by nginx";
    package = lib.mkOption {
      type = lib.types.package;
      default = self.packages.${pkgs.stdenv.hostPlatform.system}.ws-docs;
      description = "The site in site/, and the nginx config of its server block in nginx.conf.";
    };
    hostName = lib.mkOption {
      type = lib.types.str;
      default = "docs.lianawallet.com";
      description = "Host name of the name-based vhost, which can share its listen address with other vhosts.";
    };
    listen = {
      addr = lib.mkOption {
        type = lib.types.str;
        example = "127.0.0.1";
        description = "Address the vhost listens on.";
      };
      port = lib.mkOption {
        type = lib.types.port;
        example = 8000;
        description = "Port the vhost listens on.";
      };
    };
  };

  config = lib.mkIf cfg.enable {
    services.nginx = {
      enable = true;
      virtualHosts.${cfg.hostName} = {
        listen = [ cfg.listen ];
        root = "${cfg.package}/site";
        # The headers, redirects and content types, from hosting.config.mjs.
        extraConfig = ''
          include ${cfg.package}/nginx.conf;
        '';
        # The type comes from the extension, the headers from the include above.
        locations."= /commit.txt".return = "200 ${cfg.package.commit}";
      };
    };
  };
}
