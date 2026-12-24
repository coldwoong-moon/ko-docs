<!-- 원문: https://docs.github.com/en/actions/reference/security/securely-using-pull_request_target | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# pull_request_target 안전하게 사용하기

`pull_request_target` 이벤트의 보안 위험에 대해 알아보세요.

이 가이드는 워크플로에서 `pull_request_target` 이벤트를 사용해야 하는지 평가하고 관련된 보안 위험을 이해하는 데 도움을 줍니다. 또한 GitHub가 이러한 위험에 대해 기본적으로 적용하는 보호와, 필요한 경우 이러한 보호를 옵트아웃하는 방법도 설명합니다.

## `pull_request_target`의 위험

`pull_request_target`으로 트리거된 워크플로는 상승된 신뢰로 실행됩니다. 작업은 베이스 리포지토리의 `GITHUB_TOKEN`과 리포지토리 및 조직 시크릿에 대한 액세스 권한을 받습니다. 이는 협업자만 트리거할 수 있는 `push` 같은 이벤트에 부여되는 것과 같은 신뢰이며, 레이블 지정, 분류, 인증된 상태 검사 게시처럼 포크의 풀 리퀘스트에 대응하는 자동화에 `pull_request_target`이 유용한 이유입니다.

이것이 기본적으로 안전한 이유와 그 안전이 흔히 어떻게 깨지는지 이해하려면 `pull_request_target`을 [`pull_request`](../workflows-and-actions/events-that-trigger-workflows.md#pull_request)와 비교해 살펴보세요.

`pull_request` 이벤트는 (`pull_request_review` 및 `pull_request_review_comment`와 함께) 특이합니다. **풀 리퀘스트의 병합 커밋**에 있는 워크플로 파일을 실행하기 때문입니다. 포크에서 연 풀 리퀘스트의 경우 해당 커밋은 베이스 리포지토리에 쓰기 권한이 없는 사람이 제어합니다. 신뢰할 수 없는 워크플로 코드를 안전하게 실행하기 위해 GitHub는 이러한 이벤트를 읽기 전용 `GITHUB_TOKEN`으로 제한하고, 다른 시크릿에 대한 액세스를 보류하고, 컴퓨팅 남용을 방지하기 위해 포크 승인 정책을 적용합니다. 기본적으로 `pull_request` 워크플로의 `actions/checkout`도 풀 리퀘스트의 병합 커밋을 체크아웃하므로 체크아웃된 코드와 실행되는 워크플로가 일치합니다.

`pull_request_target`은 중요하고 미묘한 변경을 하나 가합니다. 워크플로와, `ref`를 지정하지 않은 이후의 모든 `actions/checkout` 호출은 풀 리퀘스트가 아니라 **베이스 리포지토리의 기본 브랜치**에서 가져옵니다. 기본 브랜치의 신뢰할 수 있는 코드만 실행되므로 시크릿과 읽기/쓰기 토큰을 부여해도 안전합니다. 기본적으로 포크의 코드는 실행되지 않습니다.

워크플로 작성자가 포크의 코드를 실행하도록 이 기본값을 재정의하면 위험이 발생합니다. 개발자는 포크의 풀 리퀘스트를 CI로 실행하는 *동시에* 시크릿에 액세스하려고 `pull_request_target`을 선택하는 경우가 많습니다. 예를 들면 비공개 레지스트리가 필요한 테스트를 실행하기 위해서입니다. 이를 위해 `actions/checkout`이 기본 브랜치 대신 풀 리퀘스트 헤드를 가리키게 하는데, 이는 안전하지 않습니다.

```yaml
# INSECURE. Provided as an example only.
on:
  pull_request_target:

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
        with:
          ref: ${{ github.event.pull_request.head.sha }}
      - name: Test
        run: make test
```

체크아웃 단계만으로는 신뢰할 수 없는 코드가 실행되지 않습니다. 워크플로 파일 자체는 여전히 기본 브랜치에서 가져옵니다. 취약점은 현재 작업 디렉터리에 체크아웃된 코드를 실행하는 *다음* 단계에서 완성됩니다. 여기서 `make test`는 풀 리퀘스트 헤드에서 가져온 `Makefile`을 실행합니다. 공격자는 `Makefile`(또는 빌드 스크립트, 테스트 명령, 종속성, 구성 파일)에 악의적인 명령이 포함된 포크에서 풀 리퀘스트를 열기만 하면 됩니다. 그러면 이러한 명령이 베이스 리포지토리의 시크릿과 토큰으로 실행됩니다.

이 패턴은 "pwn request"로 알려져 있으며 여러 공급망 침해의 근본 원인이었습니다. 자세한 내용은 GitHub Security Lab의 [Preventing pwn requests](https://securitylab.github.com/resources/github-actions-preventing-pwn-requests/)를 참고하세요. 일반적인 취약한 형태는 다음과 같습니다.

- `actions/checkout`에서 풀 리퀘스트의 헤드 또는 병합 커밋을 체크아웃한(`ref: ${{ github.event.pull_request.head.sha }}`, `ref: refs/pull/${{ github.event.pull_request.number }}/merge`) 다음 결과를 빌드, 테스트 또는 기타 방식으로 실행합니다.
- 포크의 브랜치를 직접 가져오기 위해 `repository:`를 포크로 설정합니다(`repository: ${{ github.event.pull_request.head.repo.full_name }}`).
- `actions/checkout` 외부에서 풀 리퀘스트 코드를 가져온 다음(예: `git fetch`, `gh pr checkout`을 사용하거나 포크의 `pull_request` 실행에서 아티팩트를 다운로드) 실행합니다.

pwn request는 `pull_request_target`에만 해당하는 것도 아닙니다. 시크릿과 함께 실행되는 모든 이벤트는 신뢰할 수 없는 코드를 체크아웃하거나 다운로드해 실행하면 pwn request를 일으킬 수 있습니다. 예를 들어 포크의 풀 리퀘스트 코드를 가져와 실행하는 `issue_comment` 또는 `workflow_run` 워크플로도 같은 방식으로 취약합니다. 다른 워크플로가 업로드한 아티팩트의 내용은 포크에서 왔을 수 있으므로 `workflow_run` 워크플로는 이를 신뢰할 수 없는 데이터로 취급해야 합니다.

## `pull_request_target`의 기본 정책

신뢰할 수 없는 풀 리퀘스트로부터 워크플로를 보호하기 위해 GitHub는 공개 리포지토리에서 `pull_request_target` 이벤트를 차단하는 기본 이벤트 정책을 제공합니다. 정책에 대한 자세한 내용은 [Actions 정책 소개](../../concepts/about-actions-policies.md)를 참고하세요.

기본 정책은 비공개 또는 내부 리포지토리에는 적용되지 않으며, 이미 구성한 해당 이벤트 정책을 대체하지 않습니다.

이벤트 정책을 구성하고 인사이트를 보는 방법에 대한 자세한 내용은 [GitHub Actions 워크플로 실행 통제하기](../../how-tos/administer/control-workflow-execution.md)를 참고하세요. 프로그래밍 방식으로 정책을 관리하려면 [GitHub Actions 정책용 REST API 엔드포인트](https://docs.github.com/en/rest/actions/policies)를 참고하세요.

## `pull_request_target` 사용 여부 결정하기

!!! warning "Warning"

    필요한 경우에만 `pull_request_target`을 허용하세요. 이 이벤트로 트리거된 워크플로는 리포지토리 시크릿이나 권한 있는 `GITHUB_TOKEN`에 액세스할 수 있는 상태에서 신뢰할 수 없는 풀 리퀘스트의 코드를 체크아웃, 빌드 또는 실행하지 않아야 합니다.

일부 워크플로는 상승된 신뢰로 포크 풀 리퀘스트 코드를 체크아웃해야 하며, 이것이 애초에 `pull_request_target`이 만들어진 이유입니다. 예를 들면 비공개 아티팩트 레지스트리가 필요한 커버리지 보고서를 생성하거나, 풀 리퀘스트에서 도입된 변경 사항에 대해 인증된 검사를 생성하고 실행하는 경우입니다. `pull_request_target`을 사용하거나 `actions/checkout`에서 `allow-unsafe-pr-checkout` 플래그를 옵트인하기 전에 아래 질문을 고려하세요.

- **대신 `pull_request`를 사용할 수 있습니까?** `pull_request`는 `pull_request_target`과 같은 이벤트에서 트리거되며 `pull_request` 병합 브랜치의 워크플로 코드를 실행합니다. 위에서 자세히 설명한 보호를 통해 포크의 풀 리퀘스트에서 이를 안전하게 수행합니다. 추가 시크릿 액세스가 필요하지 않으면 `pull_request`를 사용하세요. 더 복잡한 워크플로는 풀 리퀘스트 코드의 잠재적으로 위험한 처리를 시크릿 액세스와 분리하도록 재구성할 수 있습니다. 자세한 내용은 GitHub Security Lab의 [Preventing pwn requests](https://securitylab.github.com/resources/github-actions-preventing-pwn-requests/#preventing-pwn-requests)를 참고하세요.

- **체크아웃된 코드가 실행된 적이 있습니까?** 이것이 pwn request 취약점을 일으키는 결함입니다. 가장 흔하게는 `actions/checkout`으로 풀 리퀘스트 헤드를 작업 디렉터리에 체크아웃한 다음 실행할 때 발생합니다. `path` 입력을 설정하지 않으면 `actions/checkout`은 `$GITHUB_WORKSPACE` 디렉터리에 코드를 쓰며, 이는 일반적으로 이후 명령이 실행되는 작업 디렉터리입니다. 실행은 사용자가 만든 단계로만 제한되지 않습니다. `npm install` 및 `npm run build` 같은 빌드 및 테스트 명령뿐 아니라 코드가 함께 가져오는 구성 파일과 종속성도 모두 공격자가 제어하는 코드를 실행할 수 있습니다. 실행에 명백한 빌드 단계가 필요한 것은 아닙니다. **`pull_request_target` 이벤트를 사용하기 전에 체크아웃된 코드가 데이터로만 검사되고 절대 실행되지 않도록 해야 합니다**.

## `pull_request_target` 워크플로 강화하기

`pull_request_target`이 필요하다고 확인한 경우 다음 제어를 적용해 이 고위험 이벤트의 영향을 제한하세요. 이러한 제어는 워크플로가 풀 리퀘스트 코드를 체크아웃하는지와 관계없이 적용됩니다.

- **시크릿을 제한하세요.** `GITHUB_TOKEN`에 설정된 권한이 최소 권한인지, 그리고 필요한 리포지토리 및 조직 시크릿만 워크플로에 사용되는지 확인하세요. 자세한 내용은 [워크플로에서 GITHUB_TOKEN으로 인증하기](../../tutorials/authenticate-with-github_token.md#modifying-the-permissions-for-the-github_token)를 참고하세요.

- **캐싱에 미치는 영향을 이해하세요.** 캐시 포이즈닝의 위험을 줄이기 위해 `pull_request_target`으로 트리거된 워크플로는 기본 브랜치 범위의 캐시에 대한 읽기 전용 액세스 권한을 갖습니다. 이러한 워크플로는 기존 캐시 항목을 복원할 수 있지만 만들거나 덮어쓸 수 없으므로, 공유 캐시를 통해 관련 없는 다른 워크플로의 실행에 영향을 줄 수 없습니다. 이러한 워크플로가 캐시를 저장하려고 하면 저장은 실패하지만 단계와 작업은 계속되며, 실패는 워크플로 로그에 경고로 보고됩니다. 워크플로에서 캐시를 채워야 하는 경우 `push`처럼 신뢰할 수 있는 트리거에서 실행되는 워크플로에서 캐시를 저장하세요. 워크플로나 작업은 쓰기 가능한 `cache-mode`를 명시적으로 선언해 이 읽기 전용 제한을 옵트아웃할 수 있지만, `pull_request_target` 워크플로에서 그렇게 하면 이 제한이 방지하도록 설계된 캐시 포이즈닝 위험이 다시 발생합니다. 자세한 내용은 [종속성 캐싱 레퍼런스](../workflows-and-actions/dependency-caching.md#cache-access-for-low-trust-workflow-triggers)를 참고하세요.

- **기반 컴퓨팅이 격리되고 임시적인지 확인하세요.** 자체 호스팅 러너를 사용하는 경우 러너 환경이 내부 리소스로부터 적절히 제한되어 있고 GitHub Actions 실행 간에 재사용되지 않는지 확인해야 합니다. 자세한 내용은 [안전한 사용 레퍼런스](secure-use.md#hardening-for-self-hosted-runners)를 참고하세요.

- **GitHub Actions 보안 모범 사례를 적용하세요.** pwn request의 특정 위험 외에도 명령 삽입 같은 다른 일반적인 취약점이 존재해 이 권한 있는 이벤트에서 실행되는 코드에 영향을 줄 수 있습니다. 자세한 내용은 GitHub Security Lab의 [Keeping your GitHub Actions and workflows secure: Untrusted input](https://securitylab.github.com/resources/github-actions-untrusted-input/)을 참고하세요. 일반적인 GitHub Actions 취약점을 식별하고 선제적으로 보호하려면 GitHub Actions용 CodeQL을 활성화하세요. 자세한 내용은 [코드 스캐닝 기본 설정 구성하기](https://docs.github.com/en/code-security/how-tos/find-and-fix-code-vulnerabilities/configure-code-scanning/configure-code-scanning)를 참고하세요.

## 기본 제공 보호 옵트아웃하기

위의 질문을 검토하고 워크플로에 `pull_request_target`이 필요하며 이를 안전하게 사용한다는 것을 확인했으면 기본 이벤트 정책과 `actions/checkout` 보호를 옵트아웃할 수 있습니다.

`allow-unsafe-pr-checkout: true`를 `actions/checkout` 입력으로 설정하면 포크의 풀 리퀘스트 헤드 참조를 체크아웃할 수 있습니다. 체크아웃된 코드가 절대 실행되지 않는다는 것을 확인한 후에만 이 작업을 수행하세요. 이 입력의 이름은 코드 검토와 정적 분석에서 쉽게 발견할 수 있도록 의도적으로 지어졌습니다.

이 보호는 포크 풀 리퀘스트 참조만 다룹니다. 관련 없는 타사 리포지토리 같은 다른 신뢰할 수 없는 코드의 체크아웃, `git fetch`나 `gh pr checkout`을 사용한 코드 가져오기, 다운로드한 아티팩트 실행은 `actions/checkout` 검사의 대상이 아닙니다.
