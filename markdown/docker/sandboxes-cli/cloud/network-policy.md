<!-- 원문: https://docs.docker.com/sandboxes-cli/cloud/network-policy/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 클라우드 네트워크 정책 관리하기

클라우드 네트워크 정책은 클라우드 샌드박스의 아웃바운드 연결을 제어합니다. `sbx --cloud policy`를 사용하여 개인 계정 규칙을 관리하고, 개별 샌드박스에 설정한 규칙을 편집하고, 샌드박스가 강제하는 규칙을 확인하세요.

!!! important "Important"

    샌드박스를 클라우드로 이동하면 클라우드 계정의 네트워크 정책이 적용됩니다. 클라우드에 필요한 샌드박스별 규칙을 설정한 다음 연결 확인과 정책 로그로 접근을 검증하세요.

키트 규칙과 정책 규칙이 함께 작동하는 방식은 [아웃바운드 네트워크 접근](../../sandboxes/network-access.md)을 참고하세요.

## 정책 범위 이해하기

- 개인 계정에서 계정 수준의 `sbx --cloud policy` 편집은 Docker 거버넌스의 클라우드 네트워크 정책을 관리합니다. 계정에 정책 편집기 접근 권한이 있으면 Docker Home을 사용할 수도 있습니다. [로컬 샌드박스 규칙](../../ai-governance/local/index.md)은 별도로 구성하세요.
- 개별 샌드박스의 경우 [생성할 때 규칙을 설정](#create-a-sandbox-with-network-rules)하고 [그 규칙을 편집](#edit-a-sandboxs-network-rules)할 수 있습니다. 에이전트와 키트도 규칙을 제공할 수 있습니다. 적용되는 모든 정책에서 일치하는 거부 규칙이 허용 규칙보다 우선합니다.

Docker Governance가 관리하는 클라우드 네트워크 정책의 경우 CLI에서 호스트 이름과 포트 같은 대상 패턴을 사용하세요.

아직 레거시 클라우드 네트워크 정책을 사용하는 계정은 [마이그레이션 문제 해결하기](#resolve-migration-problems)를 참고하세요.

## 계정 정책 초기화하기

개인 계정 정책을 `allow-all`, `balanced` 또는 `deny-all`로 설정합니다.

```console
$ sbx --cloud policy init deny-all
```

기본값은 개인 계정 정책을 사용하는 클라우드 샌드박스에 적용됩니다. 허용 및 거부 목록이 비어 있는 상태에서 `deny-all`을 설정하면 모든 대상에 대한 명시적 거부가 기록됩니다.

`balanced` 프리셋은 `deny-all`을 기본값으로 설정하고 일반적인 개발 서비스에 대한 허용 규칙을 추가합니다.

기본값을 변경하려면 `init`을 다시 실행할 수 있습니다. 기존 허용 및 거부 규칙은 그대로 유지됩니다. 이러한 규칙을 교체하려는 경우에만 먼저 `reset`을 사용하세요.

## 네트워크 규칙 추가하기

개인 계정 정책에 예외를 추가합니다.

```console
$ sbx --cloud policy allow network api.github.com:443
```

### 네트워크 규칙을 지정하여 샌드박스 만들기

Docker Governance가 클라우드 네트워크 정책을 관리하는 경우 샌드박스를 만들 때 `--allow-network` 또는 `--deny-network`를 사용하면 나중에 CLI에서 편집할 수 있는 규칙을 설정할 수 있습니다. 이 예제는 GitHub API 접근을 허용하고 `example.com`을 거부합니다.

```console
$ sbx --cloud create --name cloud-project \
    --allow-network api.github.com:443 \
    --deny-network example.com claude
```

`sbx`가 규칙을 편집 가능하게 만들 수 없다고 경고하더라도 규칙은 여전히 적용됩니다. 편집 옵션을 확인하려면 경고에 있는 Docker Home 링크를 따라가세요.

### 샌드박스의 네트워크 규칙 편집하기

샌드박스를 만들 때 설정한 규칙을 편집하려면 `--sandbox`로 이름이나 ID를 전달하세요. 대상을 허용하려면 `allow`를, 차단하려면 `deny`를 사용합니다. 샌드박스의 허용 및 거부 목록에서 패턴을 제거하려면 `rm --resource`를 사용하세요. 제거한 후의 접근은 적용되는 다른 규칙과 기본 정책에 따라 달라집니다.

```console
$ sbx --cloud policy allow network --sandbox cloud-project registry.npmjs.org:443
$ sbx --cloud policy deny network --sandbox cloud-project example.org
$ sbx --cloud policy rm network --sandbox cloud-project --resource example.com
```

정책에 규칙을 하나 이상 유지하세요. 마지막 규칙을 교체하려면 대체할 규칙을 먼저 추가하세요. 프리셋과 재설정은 개인 계정 정책에 사용하세요.

샌드박스에 CLI에서 편집할 수 있는 규칙이 없으면 `--allow-network` 또는 `--deny-network`로 다른 샌드박스를 만드세요.

실행 중인 샌드박스는 몇 분 안에 편집 내용을 반영합니다. 중지된 샌드박스는 정책을 확인하기 전에 시작하세요.

## 네트워크 정책 살펴보기

계정 정책을 보려면 `policy ls`를 실행하세요. 적용되는 모든 정책의 규칙을 포함하여 실행 중인 샌드박스가 강제하는 정책을 보려면 해당 샌드박스의 이름이나 ID를 인수로 전달하세요.

```console
$ sbx --cloud policy ls
$ sbx --cloud policy ls cloud-project
```

변경 사항이 적용되었는지 확인하려면 접근할 수 있어야 하는 대상 하나와 차단되어야 하는 대상 하나를 테스트하세요. 그런 다음 연결 결정을 검토하세요.

```console
$ sbx --cloud exec cloud-project curl -I --max-time 10 https://registry.npmjs.org
$ sbx --cloud exec cloud-project curl -I --max-time 10 https://example.org
$ sbx --cloud policy log cloud-project
```

이 기록은 클라우드 네트워크 정책 결정을 나타냅니다. Docker AI Governance 조직 감사 로그가 아닙니다.

## 네트워크 규칙 제거하기

허용 목록이든 거부 목록이든 해당 패턴이 들어 있는 목록에서 패턴으로 개인 계정 규칙을 제거합니다.

```console
$ sbx --cloud policy rm network --resource api.github.com:443
```

개인 계정 정책을 재설정하려면 `policy reset`을 사용하세요.

```console
$ sbx --cloud policy reset
```

재설정은 개인 계정 네트워크 규칙만 모든 호스트에 대한 허용으로 교체합니다. 이 명령은 확인을 요청하고 재설정 후 서버에 저장된 기본값을 출력합니다. 스크립트에서는 `--force`를 사용하세요. 이 명령은 로컬 데몬을 다시 시작하지 않습니다.

개인 계정 정책을 사용하는 실행 중인 클라우드 샌드박스는 몇 분 안에 계정 수준의 변경 사항을 반영합니다.

## 마이그레이션 문제 해결하기

클라우드 명령은 대상이 되는 개인 계정을 레거시 클라우드 네트워크 정책에서 Docker 거버넌스로 자동으로 마이그레이션합니다. 명령이 마이그레이션이 차단되었다고 보고하면 경고에 따라 충돌을 해결한 다음 명령을 다시 실행하세요. 예를 들어 충돌하는 Docker 거버넌스 규칙이나 아직 레거시 정책에 의존하는 기존 샌드박스가 마이그레이션을 차단할 수 있습니다. Docker 거버넌스 규칙은 [Docker Home](https://app.docker.com)에서 관리하세요.

마이그레이션이 완료될 때까지 개인 계정의 클라우드 정책 명령은 레거시 정책 저장소를 사용합니다. 이 저장소에서 `policy reset`은 사용자 지정 계정 정책을 제거하고 플랫폼 기본값으로 되돌립니다.
