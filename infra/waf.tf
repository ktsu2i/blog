locals {
  zone_id = "d85ba71d3b5c0a32ce66c5b2994ac594" # ktsu2i.dev

  # The site is static, so none of these paths exist; they are only hit by scanners.
  # http.request.uri.path is normalized, so encoded variants such as /%2eenv match too.
  scanner_path_conditions = [
    "http.request.uri.path contains \"/.env\"",
    "http.request.uri.path contains \"/.git\"",
    "http.request.uri.path contains \"/.aws\"",
    "http.request.uri.path contains \"/.kube\"",
    "http.request.uri.path contains \"/.oci\"",
    "http.request.uri.path contains \"/.ssh\"",
    "http.request.uri.path contains \"/wp-\"",
    "ends_with(http.request.uri.path, \".php\")",
    "ends_with(http.request.uri.path, \".bak\")",
    "ends_with(http.request.uri.path, \".sql\")",
    "ends_with(http.request.uri.path, \".sql.gz\")",
    "ends_with(http.request.uri.path, \".tfstate\")",
    "starts_with(http.request.uri.path, \"/proxy/\")",
  ]
}

resource "cloudflare_ruleset" "waf_custom" {
  zone_id = local.zone_id
  name    = "default"
  kind    = "zone"
  phase   = "http_request_firewall_custom"

  rules = [
    {
      description = "Block vulnerability scanners"
      action      = "block"
      expression  = join(" or ", [for c in local.scanner_path_conditions : "(${c})"])
      enabled     = true
    },
  ]
}
