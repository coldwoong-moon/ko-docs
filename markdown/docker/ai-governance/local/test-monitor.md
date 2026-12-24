<!-- 원문: https://docs.docker.com/ai-governance/local/test-monitor/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 네트워크 정책 테스트 및 모니터링하기

`sbx policy check`를 사용하면 샌드박스가 대상에 접속하기 전에 정책이 그 대상을 허용하는지 알 수 있고, `sbx policy log`를 사용하면 샌드박스가 보낸 요청과 일치한 규칙을 볼 수 있습니다. 규칙이 로컬 정책, 키트, 조직 중 어디에서 왔든 두 명령은 같은 방식으로 작동합니다.

## 대상이 허용되는지 확인하기

테스트할 대상을 지정해 `sbx policy check network`를 실행합니다.

```console
$ sbx policy check network api.anthropic.com
$ sbx policy check network blocked.example.com
```

출력에는 `Allowed` 또는 `Denied`가 거버넌스 및 컨텍스트 세부 정보와 함께 보고됩니다. 확인 결과가 거부이면 종료 상태 1을 반환하므로 이 명령을 스크립트에서 사용할 수 있습니다.

대상은 호스트 이름, `host:port` 쌍, IP 주소 또는 URL일 수 있습니다. 포트가 없는 호스트 이름과 IP 주소는 포트 443으로 확인합니다. URL에서는 호스트와 포트만 사용하므로 경로는 무시됩니다.

한 샌드박스로 한정된 규칙을 포함해 그 샌드박스에서 대상을 확인하려면 `--sandbox`를 전달합니다.

```console
$ sbx policy check network --sandbox my-sandbox api.example.com
```

확인은 승인 요청을 만들지 않습니다. 샌드박스가 승인을 요청할 대상은 `Denied`로 표시되며, `Reason` 줄은 `no matching allow rule (default deny)`이거나, 조직 정책이 강제되는 경우 `approval required by policy`입니다.

확인은 HTTP 메서드나 경로가 아니라 호스트에 대한 결정을 보고합니다. HTTP 규칙을 테스트하려면 샌드박스 안에서 요청을 보내세요. 자세한 내용은 [HTTP 메서드와 경로 허용 또는 차단하기](network-rules.md#allow-or-block-http-methods-and-paths)를 참고하세요.

## 네트워크 활동 보기

샌드박스가 접속한 호스트와 일치한 규칙을 보려면 `sbx policy log`를 실행합니다.

```console
$ sbx policy log
BLOCKED REQUESTS
SANDBOX      TYPE     HOST                   PROXY        RULE            REASON         LAST SEEN        COUNT
my-sandbox   network  blocked.example.com    transparent  domain-blocked  default-deny   10:15:25 29-Jan  1

ALLOWED REQUESTS
SANDBOX      TYPE     HOST                   PROXY          RULE             REASON   LAST SEEN        COUNT
my-sandbox   network  api.anthropic.com      forward        domain-allowed            10:15:23 29-Jan  42
my-sandbox   network  registry.npmjs.org     forward-bypass domain-allowed            10:15:20 29-Jan  18
my-sandbox   network  app.example.com        browser-open                             10:15:10 29-Jan  1
```

`RULE` 열은 요청과 일치한 정책 규칙을 식별합니다. `REASON` 열에는 데몬이 추가 컨텍스트를 기록한 경우 그 내용이 포함됩니다. `PROXY` 열은 요청이 샌드박스에서 나간 방식을 보여줍니다.

| 값               | 설명                                                                                               |
| ---------------- | --------------------------------------------------------------------------------------------------------- |
| `forward`        | 포워드 프록시를 통해 라우팅됩니다. 자격 증명 주입을 지원합니다.                                          |
| `forward-bypass` | 자격 증명 주입 없이 포워드 프록시를 통해 라우팅됩니다.                                            |
| `transparent`    | 투명 프록시가 가로챕니다. 정책은 강제되지만 자격 증명 주입은 사용할 수 없습니다.       |
| `network`        | HTTP가 아닌 트래픽입니다. TCP와 실험적 UDP 이그레스는 네트워크 정책을 따릅니다. ICMP는 차단됩니다.                 |
| `browser-open`   | 샌드박스 프로세스가 호스트 브라우저에서 URL을 열도록 요청했습니다. URL을 열기 전에 정책이 강제됩니다. |

포워드 프록시와 투명 프록시가 샌드박스 트래픽을 처리하는 방식은 [네트워킹](../../sandboxes/architecture.md#networking)을 참고하세요.

로그는 네트워크 요청을 HTTP 메서드와 경로 없이 호스트별로 기록합니다. 파일 시스템 마운트 결정은 로그에 없습니다.

UDP 이그레스가 비활성화되어 있으면 차단된 일부 대상이 `<further blocked attempts>` 로그 항목을 공유합니다. 자세한 내용은 [아웃바운드 UDP 허용하기](network-rules.md#allow-outbound-udp)를 참고하세요.

## 로그 필터링하기

한 샌드박스의 요청만 보려면 이름을 전달합니다.

```console
$ sbx policy log my-sandbox
```

허용된 항목과 차단된 항목을 각각 최대 N개까지 표시하려면 `--limit N`을 사용합니다.

```console
$ sbx policy log --limit 20
```

모든 항목을 표시하려면 `--limit 0`을 사용합니다.

## 로그를 JSON 또는 YAML로 가져오기

스크립트가 읽을 수 있는 출력을 얻으려면 `--json` 또는 `--format yaml`을 전달합니다.

```console
$ sbx policy log --json
```

문서의 형식은 `{updated_at, allowed: [...], blocked: [...]}`입니다. 각 항목에는 `sandbox_id`, `host`, `proxy_type`, `rule`, `reason`, `count`, `first_seen`, `last_seen`이 포함됩니다. `--limit` 플래그는 구조화된 출력에도 적용됩니다.
