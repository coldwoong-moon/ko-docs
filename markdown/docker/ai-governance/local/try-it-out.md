<!-- 원문: https://docs.docker.com/ai-governance/local/try-it-out/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 로컬 정책 사용해 보기

이 예제에서는 샌드박스를 만들고, 그 샌드박스의 대상을 허용하고 차단하고, HTTP 메서드를 차단하고, 어떤 일이 있었는지 검토합니다. `shell` 에이전트를 사용하므로 에이전트에 로그인할 필요가 없습니다.

## 시작하기 전에

[Docker Sandboxes를 설치](../../sandboxes-cli/install.md)하세요.

조직에서 정책을 강제한다면 일부 단계가 다르게 동작합니다. 자세한 내용은 [조직 정책과 로컬 및 키트 규칙의 관계](../organization/policies/index.md#how-organization-policy-relates-to-local-and-kit-rules)를 참고하세요.

## 1단계: 샌드박스 만들기

현재 디렉터리를 작업 공간으로 사용하는 `policy-demo`라는 이름의 샌드박스를 만듭니다.

```console
$ sbx create --name policy-demo shell .
```

네트워크 [사전 설정](index.md#start-from-a-preset)을 아직 선택하지 않았다면 `sbx`가 선택을 요청합니다. 이 예제는 어떤 사전 설정에서도 작동합니다.

## 2단계: 이 샌드박스에 대상 허용하기

`example.com`에 대한 허용 규칙을 `policy-demo`에만 적용되도록 추가합니다.

```console
$ sbx policy allow network --sandbox policy-demo example.com
```

이 규칙은 다른 샌드박스에 영향을 주지 않습니다. 직접 추가한 규칙 중 이 샌드박스에 적용되는 규칙의 목록을 표시합니다.

```console
$ sbx policy ls policy-demo --wide --created-via added
```

목록에는 `example.com` 규칙이 포함되며, `sandbox:policy-demo`가 `APPLIES TO` 열에 표시됩니다. `--created-via added`는 직접 추가한 규칙만 표시하므로 사전 설정의 규칙은 나열되지 않습니다. 자세한 내용은 [정책 상태와 규칙 살펴보기](inspect.md)를 참고하세요.

샌드박스 안에서 대상에 접속합니다.

```console
$ sbx exec policy-demo -- curl -sI https://example.com
```

자세한 내용은 [로컬 네트워크 규칙 관리하기](network-rules.md)를 참고하세요.

## 3단계: 이 샌드박스에 대상 차단하기

`registry.npmjs.org`에 대한 거부 규칙을 `policy-demo`에만 적용되도록 추가합니다.

```console
$ sbx policy deny network --sandbox policy-demo registry.npmjs.org
```

대상을 확인합니다.

```console
$ sbx policy check network --sandbox policy-demo registry.npmjs.org
```

확인 결과로 `Denied`가 보고됩니다. 거부 규칙은 사전 설정과 키트가 추가하는 규칙을 포함한 허용 규칙보다 우선합니다.

## 4단계: 이 샌드박스에 HTTP 메서드 차단하기

HTTP 규칙은 호스트 전체가 아니라 호스트의 메서드와 경로에 일치합니다. HTTP 규칙을 사용하면 에이전트가 API에 쓰지는 못하게 하면서 읽기는 허용하는 것처럼 특정 API 요청을 허용하거나 차단할 수 있습니다. `POST` 요청이 `example.com`으로 전송되지 않도록 `policy-demo`에서 차단합니다.

```console
$ sbx policy deny network --sandbox policy-demo example.com --method POST
```

샌드박스 안에서 `POST` 요청을 보냅니다.

```console
$ sbx exec policy-demo -- curl -s -X POST https://example.com
```

응답은 `Blocked by local rule`로 시작합니다. 다른 메서드는 여전히 허용됩니다. 같은 대상에 `GET` 요청을 보냅니다.

```console
$ sbx exec policy-demo -- curl -s https://example.com
```

응답은 `example.com` 페이지의 HTML입니다.

`sbx policy check network`는 메서드나 경로가 아니라 호스트에 대한 결정을 보고하므로, HTTP 규칙을 테스트하려면 이와 같은 요청을 사용하세요. 자세한 내용은 [HTTP 메서드와 경로 허용 또는 차단하기](network-rules.md#allow-or-block-http-methods-and-paths)를 참고하세요.

## 5단계: 네트워크 활동 검토하기

샌드박스의 네트워크 활동을 확인합니다.

```console
$ sbx policy log policy-demo
```

자세한 내용은 [네트워크 정책 테스트 및 모니터링하기](test-monitor.md)를 참고하세요.

## 6단계: 정리하기

샌드박스를 제거합니다.

```console
$ sbx rm policy-demo
```

샌드박스를 제거하면 그 샌드박스에만 적용되는 규칙도 제거되므로, 이 예제에서 추가한 규칙을 따로 제거할 필요가 없습니다.

## 다음 단계

- 사전 설정, 한 샌드박스에 대한 규칙, 키트 규칙이 결합되는 방식을 [로컬 정책](index.md)에서 알아보세요.
- Balanced와 Locked Down 사전 설정에서 어떤 규칙도 허용하지 않는 대상을 승인하는 방법은 [승인 요청에 응답하기](approvals.md)에서 확인하세요.
- [네트워크 및 HTTP 규칙 구문](../reference/network-rules.md#http-method-and-path)을 참고하세요.
