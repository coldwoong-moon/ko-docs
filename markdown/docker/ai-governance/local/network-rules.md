<!-- 원문: https://docs.docker.com/ai-governance/local/network-rules/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 로컬 네트워크 규칙 관리하기

로컬 네트워크 규칙은 [사전 설정](index.md#start-from-a-preset)에 더해 대상을 허용하거나 차단합니다. 모든 샌드박스나 한 샌드박스에 대한 규칙을 추가하고, 규칙을 HTTP 메서드와 경로로 좁히고, 더 이상 필요하지 않은 규칙을 제거할 수 있습니다. 규칙에서 사용할 수 있는 호스트 패턴은 [네트워크 및 HTTP 규칙 구문](../reference/network-rules.md#destinations)을 참고하세요.

## 대상 허용 또는 차단하기

[`sbx policy allow`](https://docs.docker.com/reference/cli/sbx/policy/allow/)와 [`sbx policy deny`](https://docs.docker.com/reference/cli/sbx/policy/deny/)를 사용해 활성 사전 설정에 더해 접근을 추가하거나 제한합니다. 변경 사항은 즉시 적용됩니다. 규칙은 기본적으로 모든 샌드박스에 적용됩니다.

```console
$ sbx policy allow network api.anthropic.com
$ sbx policy deny network ads.example.com
```

쉼표로 구분한 목록을 사용하면 한 명령에서 여러 호스트를 지정할 수 있습니다.

```console
$ sbx policy allow network "api.anthropic.com,*.npmjs.org,*.pypi.org"
```

### 호스트 이름 차단의 제한 사항

로컬 샌드박스에서는 거부된 호스트가 허용된 호스트와 IP 주소를 공유하면 여전히 도달할 수 있습니다. 네트워크 규칙은 TLS SNI(Server Name Indication)나 HTTP `Host`처럼 연결에 귀속된 호스트 이름과 일치시키며, 다음과 같은 제한 사항이 있습니다.

- 프록시가 복호화하지 않는 연결에서는 암호화된 스트림 안의 HTTP `Host`나 `:authority`를 확인하지 않습니다.
- `CONNECT` 터널을 통해 보내거나 `HTTP_PROXY` 없이 보낸 평문 HTTP 연결에서는 첫 번째 요청의 `Host`만 확인합니다. 같은 연결의 이후 요청은 확인하지 않습니다. 이 제한 사항은 `HTTP_PROXY`로 보낸 일반 HTTP에는 적용되지 않습니다.
- 연결이 호스트 이름을 나타내지 않으면 샌드박스가 해당 주소로 확인한 허용된 호스트 이름을 사용합니다. 같은 주소로 확인된 다른 호스트 이름이 거부된 경우에도 마찬가지입니다.

### DNS 확인과 거부 규칙

거부 규칙은 호스트에 대한 연결을 차단합니다. 샌드박스가 호스트의 이름을 확인하는 것까지 항상 막지는 않습니다. 허용 규칙이 이름과 일치하면 샌드박스가 그 이름을 확인할 수 있습니다. 와일드카드 같은 광범위한 허용 규칙이 가장 흔한 원인입니다. 거부된 호스트에 대한 연결은 계속 차단됩니다.

샌드박스가 호스트 이름에 대한 DNS 요청을 보내지 못하게 하려면 그 이름과 일치하는 허용 규칙이 없도록 하세요.

## 한 샌드박스에 대상 허용 또는 차단하기

규칙을 한 샌드박스로 한정하려면 `--sandbox <name>`을 전달합니다.

```console
$ sbx policy allow network --sandbox my-sandbox api.example.com
$ sbx policy deny network --sandbox my-sandbox ads.example.com
```

샌드박스를 만들 때 `--deny-network`를 `sbx create`나 `sbx run`에 사용해 샌드박스의 거부 규칙을 추가할 수도 있습니다.

```console
$ sbx create --deny-network ads.example.com claude .
$ sbx run --deny-network ads.example.com claude
```

호스트를 둘 이상 거부하려면 플래그를 여러 번 전달합니다. 이 방식으로 추가한 규칙은 샌드박스로 한정된 다른 규칙과 마찬가지로 `sbx policy ls <name>`에 표시됩니다.

키트가 허용하는 대상을 차단하려면 그 키트를 사용하는 샌드박스에 거부 규칙을 추가합니다. 거부 규칙은 키트의 허용 규칙보다 우선합니다.

```console
$ sbx policy deny network --sandbox my-sandbox openrouter.ai
```

샌드박스를 제거하면 그 샌드박스로 한정된 규칙도 제거됩니다.

## HTTP 메서드와 경로 허용 또는 차단하기

앞 섹션의 규칙은 호스트 전체와 일치합니다. HTTP 규칙은 호스트의 특정 HTTP 메서드와 경로에 일치하므로 특정 API 요청을 허용하거나 차단할 수 있습니다. 예를 들어 에이전트가 API에 쓰지는 못하게 하면서 읽기는 허용할 수 있습니다.

특정 HTTP 메서드와 일치시키려면 허용 또는 거부 규칙에 `--method`를 추가하고, 호스트 URL 공간의 일부로 좁히려면 `--path`를 추가합니다. 셸이 와일드카드를 확장하지 않도록 경로를 따옴표로 묶으세요.

```console
$ sbx policy allow network api.github.com --method GET --path '/repos/org/project/**'
```

호스트는 스킴 없이 작성합니다. 예를 들어 `api.github.com`으로 쓰고 `https://api.github.com`으로 쓰지 않습니다. 호스트는 네트워크 규칙과 같은 패턴을 따르고 포트를 포함할 수 있지만, 호스트 이름이어야 합니다. IP 주소나 CIDR 범위와 일치시키려면 `--method`나 `--path` 없이 네트워크 규칙을 사용하세요.

경로와 쿼리 매개변수의 이름 및 값은 ASCII 문자의 대소문자를 구분하지 않습니다. 예제와 와일드카드 동작은 [HTTP 규칙](../reference/network-rules.md#http-method-and-path)을 참고하세요.

### 메서드 선택하기

여러 메서드는 쉼표로 구분한 목록으로 전달하고, 모든 메서드와 일치시키려면 `ANY`를 전달합니다. 메서드 이름은 대소문자를 구분하지 않으며, `ANY`는 특정 메서드와 함께 사용할 수 없습니다.

```console
$ sbx policy allow network api.github.com --method GET,HEAD
```

허용되는 메서드는 `GET`, `HEAD`, `POST`, `PUT`, `PATCH`, `DELETE`, `OPTIONS`, `CONNECT`, `TRACE`입니다.

### 경로 선택하기

`--path`가 없는 규칙은 호스트의 모든 경로와 일치합니다. 규칙은 경로를 하나만 받으며, 경로에는 메서드가 필요합니다. `--path`를 반복하면 마지막 값만 유지되고 쉼표는 경로의 일부로 읽히므로, 경로마다 별도의 규칙을 추가하세요.

```console
$ sbx policy allow network api.github.com --method GET --path '/repos/**'
$ sbx policy allow network api.github.com --method GET --path '/users/**'
```

경로는 `/`로 시작하고 정규 형식이어야 합니다. 전체 경로 규칙은 [HTTP 메서드와 경로](../reference/network-rules.md#http-method-and-path)를 참고하세요.

### 쿼리 매개변수 일치시키기

경로와 별도로 URL 쿼리 매개변수를 요구하려면 `--query`를 추가합니다. 둘 이상을 요구하려면 플래그를 반복합니다. 경로와 마찬가지로 쿼리 제한에도 메서드가 필요하므로 `--method`를 유지하거나 `--method ANY`를 사용하세요.

```console
$ sbx policy allow network api.example.com --method GET --path '/search' \
    --query 'team=platform' --query 'label=release*'
```

값 패턴과 일치 동작은 [쿼리 매개변수](../reference/network-rules.md#query-parameters)를 참고하세요.

### 허용된 호스트의 일부 차단하기

호스트의 일부를 제한하려면 더 광범위한 허용 규칙 위에 같은 플래그를 사용한 거부 규칙을 추가합니다.

```console
$ sbx policy allow network api.example.com
$ sbx policy deny network api.example.com --method POST --path '/admin/**'
```

## 규칙 제거하기

리소스나 규칙 ID로 규칙을 제거합니다.

```console
$ sbx policy rm network --resource ads.example.com
$ sbx policy rm network --id 2d3c1f0e-4a73-4e05-bc9d-f2f9a4b50d67
```

샌드박스로 한정된 규칙을 제거하려면 `--sandbox <name>`을 전달합니다.

```console
$ sbx policy rm network --sandbox my-sandbox --resource api.example.com
```

HTTP 규칙을 제거하려면 추가할 때 사용한 것과 같은 메서드, 경로, 모든 `--query` 플래그를 지정하거나 규칙 ID를 사용합니다.

```console
$ sbx policy rm network --resource api.example.com --method GET --path '/search' \
    --query 'team=platform' --query 'label=release*'
```

규칙의 ID를 찾으려면 `sbx policy ls --wide`를 실행합니다. 자세한 내용은 [정책 상태와 규칙 살펴보기](inspect.md)를 참고하세요.

## 아웃바운드 UDP 허용하기

아웃바운드 UDP는 실험적이며 기본적으로 비활성화되어 있습니다. UDP 허용 규칙을 추가하기 전에 실험적 기능과 UDP 이그레스(egress)를 켜세요. UDP 이그레스가 꺼진 상태에서 UDP 규칙을 저장하면 CLI가 경고를 표시합니다.

```console
$ sbx settings set platform.allowExperimentalFeatures true
$ sbx settings set feature.udp-egress true
$ sbx policy allow network --protocol udp api.example.com:443
```

로컬 허용 규칙은 기본적으로 TCP에 적용됩니다. UDP에는 `--protocol udp`를, 둘 다에는 `--protocol tcp,udp`를 사용합니다. 거부 규칙은 기본적으로 두 프로토콜 모두에 적용되며, `--protocol`을 사용하면 거부 규칙이 한 프로토콜로 제한됩니다. UDP 규칙은 TCP 규칙과 같은 조직 및 로컬 우선순위를 따릅니다.

일부 UDP 트래픽은 규칙이 무엇을 허용하든 차단됩니다.

- HTTP, SOCKS5, 시스템 프록시 또는 PAC로 선택된 프록시가 필요한 대상으로 가는 트래픽. 이러한 프록시는 UDP를 전달할 수 없기 때문입니다.
- 멀티캐스트, 링크 로컬, 미지정 주소, `255.255.255.255`, 호스트 네트워크의 브로드캐스트 주소를 포함해 로컬 네트워크 대상으로 가는 트래픽. 이 차단은 정책을 평가하기 전에 적용되므로 모든 호스트를 허용하는 규칙으로도 허용되지 않으며, mDNS와 SSDP 같은 검색 프로토콜은 샌드박스에서 작동하지 않습니다. `host.docker.internal`로 가는 UDP는 영향을 받지 않습니다. 네트워크 로그는 이러한 연결을 `<udp local network boundary>` 규칙으로 기록합니다.

UDP 규칙 목록을 표시하거나 대상을 확인하려면 다음과 같이 합니다.

```console
$ sbx policy ls --protocol udp
$ sbx policy check network --protocol udp api.example.com:443
```

UDP 이그레스가 비활성화되어 있으면 각 샌드박스 네트워크는 거부된 외부 UDP 대상 중 서로 다른 처음 20개를 개별 로그 항목으로 기록합니다. 그 이후의 대상은 `<further blocked attempts>` 항목을 공유합니다. 처음 20개 대상 중 하나에 반복해서 시도하면 해당 대상의 횟수는 계속 업데이트됩니다. 이 제한은 네트워크의 수명 동안 적용되며, 네트워크마다 자체 제한이 있습니다. 이러한 UDP 시도는 모두 차단된 상태로 유지됩니다.

## 사전 설정 지정 또는 재설정하기

사전 설정이 없으면 대화형 터미널에서 샌드박스를 실행할 때 CLI가 선택을 요청합니다. 자세한 내용은 [사전 설정에서 시작하기](index.md#start-from-a-preset)를 참고하세요. 선택 요청 없이 사전 설정을 지정하거나 새 사전 설정으로 다시 시작하려면 `sbx policy init` 또는 `sbx policy reset`을 사용합니다.

### 선택 요청 없이 사전 설정 지정하기

CI 파이프라인이나 헤드리스 서버 같은 비대화형 환경에서는 CLI가 선택을 요청할 수 없으므로, 사전 설정이 지정될 때까지 `sbx run` 같은 명령은 오류를 반환합니다. 샌드박스를 실행하기 전에 `sbx policy init`으로 사전 설정을 지정하세요.

```console
$ sbx policy init balanced
```

사용할 수 있는 값은 `allow-all`(Open), `balanced`(Balanced), `deny-all`(Locked Down)입니다. `sbx policy init`은 사전 설정이 지정되기 전에만 작동합니다. 그 이후에 사전 설정을 변경하려면 로컬 정책을 재설정하세요.

### 로컬 정책 재설정하기

사용자 지정 규칙을 모두 제거하고 새 사전 설정으로 처음부터 시작하려면 `sbx policy reset`을 사용합니다.

```console
$ sbx policy reset
```

이 명령은 로컬 정책 저장소를 삭제하고, 데몬을 다시 시작하고, 새 사전 설정을 선택하도록 요청합니다. 데몬이 종료되면 실행 중인 샌드박스가 중지됩니다. 확인 메시지를 건너뛰려면 `--force`를 전달합니다.

```console
$ sbx policy reset --force
```

!!! warning "Warning"

    `sbx policy reset`은 승인한 대상을 포함해 로컬에서 구성한 모든 정책 규칙을 삭제합니다. 해당 대상은 다음에 샌드박스가 접속할 때 다시 승인을 요청합니다. 로컬 규칙을 삭제하지 않고 조직 정책 변경 사항을 반영하려면 대신 `sbx policy refresh`를 사용하세요. 자세한 내용은 [조직 정책 변경 사항이 적용되지 않음](../troubleshooting.md#organization-policy-changes-arent-taking-effect)을 참고하세요.
