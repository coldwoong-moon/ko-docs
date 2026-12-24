<!-- 원문: https://docs.github.com/en/actions/reference/security/secure-use | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 안전한 사용 레퍼런스

워크플로를 작성하고 GitHub Actions 기능을 사용하기 위한 보안 관행입니다.

워크플로를 작성하고 GitHub Actions 보안 기능을 사용할 때의 보안 모범 사례에 대한 정보를 찾아보세요.

## 워크플로 작성하기

### 민감한 정보에 시크릿 사용하기

시크릿 값이 변환될 수 있는 방법은 여러 가지이므로 자동 수정이 보장되지 않습니다. 시크릿과 관련된 위험을 제한하려면 다음 모범 사례를 준수하세요.

- **최소 권한 원칙**

    - 리포지토리에 쓰기 권한이 있는 사용자는 누구나 리포지토리에 구성된 모든 시크릿에 대한 읽기 권한을 갖습니다. 따라서 워크플로 내에서 사용되는 자격 증명에 필요한 최소한의 권한만 있는지 확인해야 합니다.
    - 액션은 `github.token` 컨텍스트에서 `GITHUB_TOKEN`에 액세스해 사용할 수 있습니다. 자세한 내용은 [컨텍스트 레퍼런스](../workflows-and-actions/contexts.md#github-context)를 참고하세요. 따라서 `GITHUB_TOKEN`에 필요한 최소 권한만 부여되었는지 확인해야 합니다. `GITHUB_TOKEN`의 기본 권한을 리포지토리 콘텐츠에 대한 읽기 권한으로만 설정하는 것이 좋은 보안 관행입니다. 그런 다음 필요에 따라 워크플로 파일 내의 개별 작업에 대한 권한을 늘릴 수 있습니다. 자세한 내용은 [워크플로에서 GITHUB_TOKEN으로 인증하기](../../tutorials/authenticate-with-github_token.md#modifying-the-permissions-for-the-github_token)를 참고하세요.

- **민감한 데이터 마스킹**

    - 민감한 데이터는 워크플로 파일에 **절대** 일반 텍스트로 저장하지 않아야 합니다. `::add-mask::VALUE`를 사용해 GitHub 시크릿이 아닌 모든 민감한 정보를 마스킹하세요. 이렇게 하면 값이 시크릿으로 취급되어 로그에서 수정됩니다. 데이터 마스킹에 대한 자세한 내용은 [GitHub Actions 워크플로 명령](../workflows-and-actions/workflow-commands.md#masking-a-value-in-a-log)을 참고하세요.

- **노출된 시크릿 삭제 및 교체**

    - 시크릿 수정은 워크플로 러너가 수행합니다. 즉, 시크릿은 작업 내에서 사용되었고 러너가 액세스할 수 있는 경우에만 수정됩니다. 수정되지 않은 시크릿이 워크플로 실행 로그로 전송되면 로그를 삭제하고 시크릿을 교체해야 합니다. 로그 삭제에 대한 정보는 [워크플로 실행 로그 사용하기](../../how-tos/monitor-workflows/use-workflow-run-logs.md#deleting-logs)를 참고하세요.

- **구조화된 데이터를 시크릿으로 사용하지 않기**

    - 수정은 주로 특정 시크릿 값과 정확히 일치하는 항목을 찾는 데 의존하므로, 구조화된 데이터를 사용하면 로그 내 시크릿 수정이 실패할 수 있습니다. 예를 들어 JSON, XML 또는 YAML(또는 이와 비슷한 형식)의 blob을 사용해 시크릿 값을 캡슐화하지 마세요. 시크릿이 올바르게 수정될 가능성이 크게 줄어듭니다. 대신 민감한 값마다 개별 시크릿을 만드세요.

- **워크플로 내에서 사용되는 모든 시크릿 등록**

    - 워크플로 내에서 시크릿을 사용해 다른 민감한 값을 생성하는 경우, 생성된 값이 로그에 나타나면 수정되도록 해당 값을 공식적으로 [시크릿으로 등록](https://github.com/actions/toolkit/tree/main/packages/core#setting-a-secret)해야 합니다. 예를 들어 비공개 키를 사용해 웹 API에 액세스하기 위한 서명된 JWT를 생성하는 경우 해당 JWT를 시크릿으로 등록하세요. 그러지 않으면 로그 출력에 들어가도 수정되지 않습니다.
    - 시크릿 등록은 모든 종류의 변환/인코딩에도 적용됩니다. 시크릿이 어떤 방식으로든 변환된 경우(예: Base64 또는 URL 인코딩) 새 값도 시크릿으로 등록하세요.

- **시크릿 처리 방식 감사**

    - 시크릿이 예상대로 처리되고 있는지 확인할 수 있도록 시크릿이 사용되는 방식을 감사하세요. 워크플로를 실행하는 리포지토리의 소스 코드를 검토하고 워크플로에서 사용되는 모든 액션을 확인하면 됩니다. 예를 들어 의도하지 않은 호스트로 전송되거나 로그 출력에 명시적으로 출력되지 않는지 확인하세요.
    - 유효한 입력과 유효하지 않은 입력을 테스트한 후 워크플로의 실행 로그를 보고 시크릿이 올바르게 수정되었는지 또는 표시되지 않는지 확인하세요. 호출하는 명령이나 도구가 `STDOUT`과 `STDERR`로 오류를 보내는 방식이 항상 명확한 것은 아니며, 이후 시크릿이 오류 로그에 남을 수 있습니다. 따라서 유효한 입력과 유효하지 않은 입력을 테스트한 후 워크플로 로그를 수동으로 검토하는 것이 좋습니다. 의도치 않게 민감한 데이터가 포함되었을 수 있는 워크플로 로그를 정리하는 방법에 대한 정보는 [워크플로 실행 로그 사용하기](../../how-tos/monitor-workflows/use-workflow-run-logs.md#deleting-logs)를 참고하세요.

- **등록된 시크릿 감사 및 교체**

    - 등록된 시크릿을 정기적으로 검토해 여전히 필요한지 확인하세요. 더 이상 필요하지 않은 시크릿은 제거하세요.
    - 손상된 시크릿이 유효한 기간을 줄이기 위해 시크릿을 정기적으로 교체하세요.

- **시크릿 액세스에 대한 검토 요구 고려**

    - 필수 검토자를 사용해 환경 시크릿을 보호할 수 있습니다. 검토자가 승인할 때까지 워크플로 작업은 환경 시크릿에 액세스할 수 없습니다. 환경에 시크릿을 저장하거나 환경에 대한 검토를 요구하는 방법에 대한 자세한 내용은 [GitHub Actions에서 시크릿 사용하기](../../how-tos/write-workflows/choose-what-workflows-do/use-secrets.md)와 [배포용 환경 관리하기](../../how-tos/deploy/configure-and-manage-deployments/manage-environments.md)를 참고하세요.

### 스크립트 삽입 공격을 완화하기 위한 모범 사례

워크플로에서 스크립트 삽입 위험을 완화하기 위해 권장되는 접근 방식은 다음과 같습니다.

#### 인라인 스크립트 대신 액션 사용하기

권장되는 접근 방식은 컨텍스트 값을 인수로 처리하는 JavaScript 액션을 만드는 것입니다. 이 접근 방식에서는 컨텍스트 값이 셸 스크립트를 생성하는 데 사용되지 않고 액션에 인수로 전달되므로 삽입 공격에 취약하지 않습니다.

```yaml
uses: fakeaction/checktitle@v3
with:
  title: ${{ github.event.pull_request.title }}
```

#### 중간 환경 변수 사용하기

인라인 스크립트의 경우 신뢰할 수 없는 입력을 처리하는 데 선호되는 접근 방식은 표현식의 값을 중간 환경 변수로 설정하는 것입니다. 다음 예는 Bash를 사용해 `github.event.pull_request.title` 값을 환경 변수로 처리합니다.

```yaml
      - name: Check PR title
        env:
          TITLE: ${{ github.event.pull_request.title }}
        run: |
          if [[ "$TITLE" =~ ^octocat ]]; then
          echo "PR title starts with 'octocat'"
          exit 0
          else
          echo "PR title did not start with 'octocat'"
          exit 1
          fi
```

이 예에서 시도된 스크립트 삽입은 성공하지 못하며, 이는 로그의 다음 줄에 반영됩니다.

```shell
   env:
     TITLE: a"; ls $GITHUB_WORKSPACE"
PR title did not start with 'octocat'
```

이 접근 방식에서는 `${{ github.event.pull_request.title }}` 표현식의 값이 메모리에 저장되어 변수로 사용되며 스크립트 생성 프로세스와 상호 작용하지 않습니다. 또한 [단어 분할](https://github.com/koalaman/shellcheck/wiki/SC2086)을 방지하기 위해 큰따옴표로 묶은 셸 변수를 사용하는 것을 고려하세요. 다만 이는 셸 스크립트 작성에 대한 [여러 일반적인 권장 사항 중 하나](https://mywiki.wooledge.org/BashPitfalls)이며 GitHub Actions에만 해당하는 것은 아닙니다.

#### 코드 스캔에 워크플로 템플릿 사용하기

코드 스캔을 사용하면 보안 취약점이 프로덕션에 도달하기 전에 찾을 수 있습니다. GitHub는 코드 스캔을 위한 워크플로 템플릿을 제공합니다. 처음부터 시작하는 대신 이러한 제안된 워크플로를 사용해 코드 스캔 워크플로를 구성할 수 있습니다. GitHub의 워크플로인 CodeQL 분석 워크플로는 CodeQL을 기반으로 합니다. 타사 워크플로 템플릿도 사용할 수 있습니다.

자세한 내용은 [코드 스캐닝](https://docs.github.com/en/code-security/concepts/code-scanning/code-scanning)과 [코드 스캐닝 고급 설정 구성하기](https://docs.github.com/en/code-security/how-tos/find-and-fix-code-vulnerabilities/configure-code-scanning/configuring-advanced-setup-for-code-scanning#configuring-code-scanning-using-third-party-actions)를 참고하세요.

#### 토큰의 권한 제한하기

노출된 토큰의 위험을 완화하려면 할당된 권한을 제한하는 것을 고려하세요. 자세한 내용은 [워크플로에서 GITHUB_TOKEN으로 인증하기](../../tutorials/authenticate-with-github_token.md#modifying-the-permissions-for-the-github_token)를 참고하세요.

## 신뢰할 수 없는 코드 체크아웃의 위험 완화하기

스크립트 삽입 공격과 마찬가지로, 액션 처리를 자동으로 트리거하는 신뢰할 수 없는 풀 리퀘스트 콘텐츠도 보안 위험이 될 수 있습니다. `pull_request_target`과 `workflow_run` 워크플로 트리거를 신뢰할 수 없는 풀 리퀘스트의 체크아웃과 함께 사용하면 리포지토리가 보안 침해에 노출됩니다. 이러한 워크플로에는 권한이 부여되어 있습니다. 즉, 권한이 부여된 다른 워크플로 트리거와 기본 브랜치의 같은 캐시를 공유하며, 리포지토리 쓰기 권한과 참조된 시크릿에 대한 액세스 권한이 있을 수 있습니다. 이러한 취약점은 리포지토리를 탈취하는 데 악용될 수 있습니다.

이러한 트리거와 사용 방법, 관련된 위험에 대한 자세한 내용은 [워크플로를 트리거하는 이벤트](../workflows-and-actions/events-that-trigger-workflows.md#pull_request_target)와 [워크플로를 트리거하는 이벤트](../workflows-and-actions/events-that-trigger-workflows.md#workflow_run)를 참고하세요.

신뢰할 수 없는 코드 체크아웃의 위험에 대한 추가 예와 지침은 GitHub Security Lab의 [Preventing pwn requests](https://securitylab.github.com/research/github-actions-preventing-pwn-requests/)와 OpenSSF Scorecard의 [Dangerous-Workflow](https://github.com/ossf/scorecard/blob/main/docs/checks.md#dangerous-workflow) 문서를 참고하세요.

`pull_request_target` 사용 여부 결정, 이러한 워크플로 강화, `actions/checkout` 보호 옵트아웃에 대한 자세한 지침은 [pull_request_target 안전하게 사용하기](securely-using-pull_request_target.md)를 참고하세요.

### 모범 사례

- 필요하지 않으면 `pull_request_target` 워크플로 트리거를 사용하지 마세요. 워크플로 간 권한 분리에는 `workflow_run`이 더 나은 트리거입니다. 워크플로에 권한 있는 컨텍스트가 실제로 필요한 경우에만 이러한 워크플로 트리거를 사용하세요.

- 신뢰할 수 없는 풀 리퀘스트나 코드 콘텐츠와 함께 `pull_request_target` 및 `workflow_run` 워크플로 트리거를 사용하지 마세요. 이러한 트리거를 사용하는 워크플로는 풀 리퀘스트 포크나 사용자가 제어하지 않는 리포지토리의 코드를 포함해 신뢰할 수 없는 코드를 명시적으로 체크아웃하지 않아야 합니다. `workflow_run`에서 트리거된 워크플로는 다른 워크플로에서 업로드된 아티팩트를 주의해서 취급해야 합니다.

- CodeQL은 잠재적으로 취약한 GitHub Actions 워크플로를 스캔하고 탐지할 수 있습니다. 리포지토리에 대한 기본 설정을 구성하고 GitHub Actions 스캔이 활성화되어 있는지 확인할 수 있습니다. 자세한 내용은 [코드 스캐닝 기본 설정 구성하기](https://docs.github.com/en/code-security/how-tos/find-and-fix-code-vulnerabilities/configure-code-scanning/configure-code-scanning)를 참고하세요.

- OpenSSF Scorecards는 GitHub Actions를 사용할 때의 다른 보안 위험과 함께 잠재적으로 취약한 워크플로를 식별하는 데 도움이 될 수 있습니다. 이 문서 뒷부분의 [OpenSSF Scorecards를 사용해 워크플로 종속성 보호하기](#using-openssf-scorecards-to-secure-workflow-dependencies)를 참고하세요.

## 타사 액션 사용하기

워크플로의 개별 작업은 다른 작업과 상호 작용하고 다른 작업을 손상시킬 수 있습니다. 예를 들어 작업이 나중 작업에서 사용하는 환경 변수를 쿼리하거나, 나중 작업이 처리하는 공유 디렉터리에 파일을 쓰거나, 더 직접적으로는 Docker 소켓과 상호 작용해 실행 중인 다른 컨테이너를 검사하고 그 안에서 명령을 실행할 수 있습니다.

즉, 워크플로 내에서 단일 액션이 손상되면 매우 심각할 수 있습니다. 손상된 액션이 리포지토리에 구성된 모든 시크릿에 액세스할 수 있고 `GITHUB_TOKEN`을 사용해 리포지토리에 쓸 수 있기 때문입니다. 따라서 GitHub의 타사 리포지토리에서 액션을 가져오는 데는 상당한 위험이 있습니다.

가장 좋은 방법은 잠금 파일로 **워크플로 종속성을 잠그는** 것입니다. 이렇게 하면 전이 종속성을 포함해 워크플로가 의존하는 모든 액션의 정확한 커밋이 기록되고, 런타임에 각 소스 리포지토리의 ID가 확인됩니다. 이는 사용할 수 있는 가장 강력한 보호이며, 이를 채택하는 리포지토리에서는 SHA 고정을 대체합니다. 자세한 내용은 [워크플로 종속성 잠금 파일](../../concepts/security/workflow-dependency-lockfiles.md)을 참고하세요.

잠금 파일을 채택할 수 **없는** 리포지토리의 경우 다음을 수행할 수 있습니다.

- **액션을 전체 길이 커밋 SHA에 고정**

    워크플로 파일에서 액션에 대한 참조를 커밋 SHA에 고정하세요. 이렇게 하면 공격자가 유효한 Git 개체 페이로드에 대한 SHA-1 충돌을 생성해야 하므로, 공격자가 액션의 리포지토리에 백도어를 추가할 위험을 완화하는 데 도움이 됩니다. SHA를 선택할 때는 리포지토리 포크가 아니라 액션의 리포지토리에서 가져온 것인지 확인해야 합니다.

    워크플로에서 전체 길이 커밋 SHA를 사용하는 예는 [미리 작성된 구성 요소를 워크플로에서 사용하기](../../how-tos/write-workflows/choose-what-workflows-do/find-and-customize-actions.md#using-shas)를 참고하세요.

- **작성자를 신뢰하는 경우에만 액션을 태그에 고정**

    태그를 지정하려면 액션의 작성자를 신뢰하는지 확인하세요. GitHub Marketplace의 'Verified creator' 배지는 GitHub가 ID를 확인한 팀이 액션을 작성했음을 나타내므로 유용한 신호입니다. 작성자를 신뢰하더라도 이 접근 방식에는 위험이 있습니다. 공격자가 액션을 저장하는 리포지토리에 액세스하면 태그를 이동하거나 삭제할 수 있기 때문입니다.

어떤 조치를 취하든 항상 **액션의 소스 코드를 감사**하세요. 액션이 리포지토리의 콘텐츠와 시크릿을 예상대로 처리하는지 확인하세요. 예를 들어 시크릿이 의도하지 않은 호스트로 전송되거나 실수로 로그에 남지 않는지 확인하세요.

### 타사 워크플로 재사용하기

타사 액션 사용에 대해 위에서 설명한 것과 같은 원칙이 타사 워크플로 사용에도 적용됩니다. 위에 설명된 것과 같은 모범 사례를 따르면 워크플로 재사용과 관련된 위험을 완화하는 데 도움이 됩니다. 자세한 내용은 [워크플로 재사용하기](../../how-tos/reuse-automations/reuse-workflows.md)를 참고하세요.

## GitHub의 보안 기능

GitHub는 코드를 더 안전하게 만드는 많은 기능을 제공합니다. GitHub의 기본 제공 기능을 사용해 워크플로가 의존하는 액션을 파악하고, 사용하는 액션의 취약점에 대한 알림을 받고, 워크플로의 액션을 최신 상태로 유지하는 프로세스를 자동화할 수 있습니다. 액션을 게시하고 유지 관리하는 경우 GitHub를 사용해 취약점과 수정 방법에 대해 커뮤니티와 소통할 수 있습니다. GitHub가 제공하는 보안 기능에 대한 자세한 내용은 [GitHub 보안 기능](https://docs.github.com/en/code-security/getting-started/github-security-features#about-githubs-security-features)을 참고하세요.

### `CODEOWNERS`를 사용해 변경 사항 모니터링하기

`CODEOWNERS` 기능을 사용해 워크플로 파일의 변경 방식을 제어할 수 있습니다. 예를 들어 모든 워크플로 파일이  `.github/workflows`에 저장되어 있는 경우 이 디렉터리를 코드 소유자 목록에 추가하면, 이러한 파일에 제안된 모든 변경 사항은 먼저 지정된 검토자의 승인을 받아야 합니다.

자세한 내용은 [코드 소유자 소개](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-code-owners)를 참고하세요.

### OpenID Connect를 사용해 클라우드 리소스에 액세스하기

GitHub Actions 워크플로가 OpenID Connect(OIDC)를 지원하는 클라우드 공급자의 리소스에 접근해야 한다면, 워크플로가 클라우드 공급자에 직접 인증하도록 구성할 수 있습니다. 그러면 이러한 자격 증명을 수명이 긴 시크릿으로 저장하지 않아도 되고 다른 보안 이점도 얻을 수 있습니다. 자세한 내용은 [OpenID Connect](../../concepts/security/openid-connect.md)를 참고하세요.

!!! note "Note"

    AWS에서는 OIDC의 사용자 지정 클레임이 지원되지 않습니다.

### Dependabot 버전 업데이트를 사용해 액션을 최신 상태로 유지하기

Dependabot을 사용해 리포지토리에서 사용되는 액션과 재사용 가능한 워크플로에 대한 참조를 최신 상태로 유지할 수 있습니다. 액션은 자동화된 프로세스를 더 빠르고 안전하고 안정적으로 만들기 위해 버그 수정과 새로운 기능으로 자주 업데이트됩니다. Dependabot은 이를 자동으로 수행하므로 종속성을 유지 관리하는 수고를 덜어 줍니다. 자세한 내용은 [Dependabot으로 액션을 최신 상태로 유지하기](https://docs.github.com/en/code-security/how-tos/secure-your-supply-chain/secure-your-dependencies/auto-update-actions)와 [Dependabot 보안 업데이트](https://docs.github.com/en/code-security/concepts/supply-chain-security/dependabot-security-updates)를 참고하세요.

### GitHub Actions가 풀 리퀘스트를 만들거나 승인하지 못하게 하기

GitHub Actions 워크플로가 풀 리퀘스트를 만들거나 승인하는 것을 허용하거나 방지하도록 선택할 수 있습니다. 워크플로나 다른 자동화가 풀 리퀘스트를 만들거나 승인하도록 허용하면, 적절한 감독 없이 풀 리퀘스트가 병합되는 경우 보안 위험이 될 수 있습니다.

이 설정을 구성하는 방법에 대한 자세한 내용은 [조직의 GitHub Actions 비활성화 또는 제한하기](https://docs.github.com/en/organizations/managing-organization-settings/disabling-or-limiting-github-actions-for-your-organization#preventing-github-actions-from-creating-or-approving-pull-requests)와 [리포지토리의 GitHub Actions 설정 관리하기](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/enabling-features-for-your-repository/managing-github-actions-settings-for-a-repository#preventing-github-actions-from-creating-or-approving-pull-requests)를 참고하세요.

### 코드 스캔을 사용해 워크플로 보호하기

코드 스캔은 GitHub Actions 워크플로에서 사용되는 일반적인 취약 패턴을 자동으로 탐지하고 개선 사항을 제안할 수 있습니다.
코드 스캔을 활성화하는 방법에 대한 자세한 내용은 [코드 스캐닝 기본 설정 구성하기](https://docs.github.com/en/code-security/how-tos/find-and-fix-code-vulnerabilities/configure-code-scanning/configure-code-scanning)를 참고하세요.

### OpenSSF Scorecards를 사용해 워크플로 종속성 보호하기

[Scorecards](https://github.com/ossf/scorecard)는 위험한 공급망 관행을 표시하는 자동화된 보안 도구입니다. [Scorecards 액션](https://github.com/marketplace/actions/ossf-scorecard-action)과 [워크플로 템플릿](https://github.com/actions/starter-workflows)을 사용해 보안 모범 사례를 따를 수 있습니다. 구성하면 Scorecards 액션은 리포지토리가 변경될 때 자동으로 실행되고, 기본 제공 코드 스캔 환경을 사용해 위험한 공급망 관행에 대해 개발자에게 경고합니다. Scorecards 프로젝트는 스크립트 삽입 공격, 토큰 권한, 고정된 액션을 포함해 여러 검사를 실행합니다.

### GitHub 호스팅 러너의 보안 강화

GitHub 호스팅 러너는 보안 위험을 완화하는 데 도움이 되는 조치를 취합니다.

#### GitHub 호스팅 러너의 공급망 검토하기

GitHub가 유지 관리하는 이미지에서 만든 GitHub 호스팅 러너의 경우 SBOM(소프트웨어 자재 명세서)을 확인해 러너에 어떤 소프트웨어가 미리 설치되어 있는지 볼 수 있습니다. 사용자에게 SBOM을 제공하면 사용자가 취약점 스캐너로 실행해 제품에 취약점이 있는지 확인할 수 있습니다. 아티팩트를 빌드하는 경우 소프트웨어를 만드는 데 사용된 모든 항목의 포괄적인 목록을 위해 이 SBOM을 자재 명세서에 포함할 수 있습니다.

SBOM은 ARM 기반 러너를 포함해 GitHub가 유지 관리하는 Ubuntu, Windows, macOS 러너 이미지에 대해 사용할 수 있습니다. 빌드의 SBOM은 https://github.com/actions/runner-images/releases 의 릴리스 자산에서 찾을 수 있습니다. 파일 이름이 `sbom.IMAGE-NAME.json.zip` 형식인 SBOM은 각 릴리스의 첨부 파일에서 찾을 수 있습니다.

#### 호스트에 대한 액세스 거부

GitHub 호스팅 러너는 다양한 암호화폐 채굴 풀과 악의적인 사이트에 대한 네트워크 액세스를 차단하는 `/etc/hosts` 파일과 함께 프로비저닝됩니다. MiningMadness.com 및 cpu-pool.com 같은 호스트는 localhost로 다시 라우팅되므로 심각한 보안 위험을 초래하지 않습니다. 자세한 내용은 [GitHub 호스팅 러너](../../concepts/runners/github-hosted-runners.md)를 참고하세요.

### 자체 호스팅 러너의 보안 강화

**GitHub 호스팅** 러너는 임시적이고 깨끗한 격리된 가상 머신 내에서 코드를 실행합니다. 즉, 이 환경을 지속적으로 손상시키거나 부트스트랩 프로세스 중에 이 환경에 배치된 것보다 더 많은 정보에 액세스할 방법이 없습니다.

GitHub의 **자체 호스팅** 러너는 임시적이고 깨끗한 가상 머신에서 실행된다는 보장이 없으며, 워크플로의 신뢰할 수 없는 코드에 의해 지속적으로 손상될 수 있습니다.

따라서 모든 사용자가 리포지토리에 풀 리퀘스트를 열고 환경을 손상시킬 수 있으므로, GitHub에서 자체 호스팅 러너는 거의 [절대 공개 리포지토리에 사용하지 않아야](#) 합니다. 마찬가지로 비공개 또는 내부 리포지토리에서 자체 호스팅 러너를 사용할 때도 주의하세요. 리포지토리를 포크하고 풀 리퀘스트를 열 수 있는 사람(일반적으로 리포지토리에 대한 읽기 권한이 있는 사람)은 누구나 시크릿과 `GITHUB_TOKEN`에 대한 액세스 권한을 얻는 것을 포함해 자체 호스팅 러너 환경을 손상시킬 수 있기 때문입니다. 이 토큰은 설정에 따라 리포지토리에 대한 쓰기 권한을 부여할 수 있습니다. 워크플로는 환경과 필수 검토를 사용해 환경 시크릿에 대한 액세스를 제어할 수 있지만, 이러한 워크플로는 격리된 환경에서 실행되지 않으며 자체 호스팅 러너에서 실행될 때 여전히 같은 위험에 취약합니다.

조직 소유자는 리포지토리 수준 자체 호스팅 러너를 만들 수 있는 리포지토리를 선택할 수 있습니다.

자세한 내용은 [조직의 GitHub Actions 비활성화 또는 제한하기](https://docs.github.com/en/organizations/managing-organization-settings/disabling-or-limiting-github-actions-for-your-organization#limiting-the-use-of-self-hosted-runners)를 참고하세요.

자체 호스팅 러너가 조직 또는 엔터프라이즈 수준에서 정의되면 GitHub는 여러 리포지토리의 워크플로를 같은 러너에 예약할 수 있습니다. 따라서 이러한 환경의 보안 침해는 광범위한 영향을 미칠 수 있습니다. 침해의 범위를 줄이려면 자체 호스팅 러너를 별도의 그룹으로 구성해 경계를 만들 수 있습니다. 러너 그룹에 액세스할 수 있는 조직과 리포지토리를 제한할 수 있습니다. 자세한 내용은 [그룹으로 자체 호스팅 러너 접근 관리하기](../../how-tos/manage-runners/self-hosted-runners/manage-access.md)를 참고하세요.

자체 호스팅 러너 머신의 환경도 고려해야 합니다.

- 자체 호스팅 러너로 구성된 머신에는 어떤 민감한 정보가 있습니까? 예를 들면 비공개 SSH 키, API 액세스 토큰 등입니다.
- 머신에 민감한 서비스에 대한 네트워크 액세스 권한이 있습니까? 예를 들면 Azure 또는 AWS 메타데이터 서비스입니다. 이 환경에 있는 민감한 정보의 양은 최소한으로 유지해야 하며, 워크플로를 호출할 수 있는 모든 사용자가 이 환경에 액세스할 수 있다는 점을 항상 염두에 두어야 합니다.

일부 고객은 각 작업 실행 후 자체 호스팅 러너를 자동으로 제거하는 시스템을 구현해 이러한 위험을 부분적으로 완화하려고 할 수 있습니다. 그러나 자체 호스팅 러너가 하나의 작업만 실행하도록 보장할 방법이 없으므로 이 접근 방식은 의도한 만큼 효과적이지 않을 수 있습니다. 일부 작업은 시크릿을 명령줄 인수로 사용하는데, 같은 러너에서 실행 중인 다른 작업이 `ps x -w` 등으로 이를 볼 수 있습니다. 이로 인해 시크릿이 유출될 수 있습니다.

#### Just-In-Time 러너 사용하기

러너 등록 보안을 개선하기 위해 REST API를 사용해 임시 JIT(Just-In-Time) 러너를 만들 수 있습니다. 이러한 자체 호스팅 러너는 최대 하나의 작업을 수행한 후 리포지토리, 조직 또는 엔터프라이즈에서 자동으로 제거됩니다. JIT 러너 구성에 대한 자세한 내용은 [자체 호스팅 러너용 REST API 엔드포인트](https://docs.github.com/en/rest/actions/self-hosted-runners#create-configuration-for-a-just-in-time-runner-for-an-organization)를 참고하세요.

!!! note "Note"

    JIT 러너를 호스팅하기 위해 하드웨어를 재사용하면 환경의 정보가 노출될 위험이 있습니다. 자동화를 사용해 JIT 러너가 깨끗한 환경을 사용하도록 하세요. 자세한 내용은 [자체 호스팅 러너 레퍼런스](../runners/self-hosted-runners.md#ephemeral-runners-for-autoscaling)를 참고하세요.

REST API 응답에서 구성 파일을 받으면 시작할 때 러너에 전달할 수 있습니다.

```shell
./run.sh --jitconfig ${encoded_jit_config}
```

#### 자체 호스팅 러너의 관리 전략 계획하기

자체 호스팅 러너는 GitHub 계층 구조의 다양한 수준, 즉 엔터프라이즈, 조직 또는 리포지토리 수준에 추가할 수 있습니다. 이 배치에 따라 러너를 관리할 수 있는 사람이 결정됩니다.

**중앙 집중식 관리:**

- 중앙 팀이 자체 호스팅 러너를 소유하게 하려면 공통된 가장 높은 조직 또는 엔터프라이즈 수준에 러너를 추가하는 것이 좋습니다. 이렇게 하면 팀이 한곳에서 러너를 보고 관리할 수 있습니다.
- 조직이 하나뿐이면 조직 수준에 러너를 추가하는 것이 사실상 같은 접근 방식이지만, 나중에 다른 조직을 추가하면 어려움을 겪을 수 있습니다.

**분산 관리:**

- 각 팀이 자체 호스팅 러너를 직접 관리하는 경우 팀 소유권의 가장 높은 수준에 러너를 추가하는 것이 좋습니다. 예를 들어 각 팀이 자체 조직을 소유하는 경우 러너도 조직 수준에 추가하는 것이 가장 간단합니다.
- 리포지토리 수준에 러너를 추가할 수도 있지만, 리포지토리 간에 러너를 공유할 수 없으므로 관리 오버헤드가 늘어나고 필요한 러너 수도 증가합니다.

#### 클라우드 공급자에 인증하기

GitHub Actions를 사용해 클라우드 공급자에 배포하거나 시크릿 관리에 HashiCorp Vault를 사용하려는 경우, OpenID Connect를 사용해 워크플로 실행을 위한 단기의 범위가 적절히 지정된 액세스 토큰을 만드는 것을 고려하는 것이 좋습니다. 자세한 내용은 [OpenID Connect](../../concepts/security/openid-connect.md)를 참고하세요.

### GitHub Actions 이벤트 감사하기

보안 로그를 사용해 사용자 계정의 활동을 모니터링하고 감사 로그를 사용해 조직의 활동을 모니터링할 수 있습니다. 보안 및 감사 로그에는 작업의 유형, 실행된 시점, 작업을 수행한 개인 계정이 기록됩니다.

예를 들어 감사 로그를 사용해 조직 시크릿의 변경 사항을 추적하는 `org.update_actions_secret` 이벤트를 추적할 수 있습니다.

![조직의 감사 로그에서 "action:org.update_actions_secret"을 검색한 스크린샷. 결과 두 개가 표시되어 있습니다.](../../../../github-actions/img/help/repository/audit-log-entries.png.webp)

각 계정 유형의 감사 로그에서 찾을 수 있는 이벤트의 전체 목록은 다음 문서를 참고하세요.

- [보안 로그 이벤트](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/security-log-events)
- [조직의 감사 로그 이벤트](https://docs.github.com/en/organizations/keeping-your-organization-secure/managing-security-settings-for-your-organization/audit-log-events-for-your-organization)

### 워크플로의 종속성 이해하기

종속성 그래프를 사용해 리포지토리의 워크플로가 사용하는 액션을 탐색할 수 있습니다. 종속성 그래프는 리포지토리에 저장된 매니페스트 및 잠금 파일의 요약입니다. 또한 `./github/workflows/`의 파일을 매니페스트로 인식합니다. 즉, `jobs[*].steps[*].uses` 또는 `jobs.<job_id>.uses` 구문을 사용해 참조된 모든 액션이나 워크플로는 종속성으로 구문 분석됩니다.

종속성 그래프에는 워크플로에서 사용되는 액션에 대한 다음 정보가 표시됩니다.

- 액션을 소유한 계정 또는 조직.
- 액션을 참조하는 워크플로 파일.
- 액션이 고정된 버전 또는 SHA.

종속성 그래프에서 종속성은 취약점 심각도에 따라 자동으로 정렬됩니다. 사용하는 액션에 보안 권고가 있으면 목록 맨 위에 표시됩니다. 종속성 그래프에서 권고로 이동해 취약점 해결 지침에 액세스할 수 있습니다.

종속성 그래프는 공개 리포지토리에서 활성화되어 있으며, 비공개 리포지토리에서는 활성화하도록 선택할 수 있습니다. 종속성 그래프 사용에 대한 자세한 내용은 [리포지토리의 종속성 살펴보기](https://docs.github.com/en/code-security/how-tos/secure-your-supply-chain/secure-your-dependencies/explore-dependencies)를 참고하세요.

### 사용하는 액션의 보안 취약점 파악하기

마켓플레이스에서 사용할 수 있는 액션의 경우 GitHub는 관련 보안 권고를 검토한 다음 해당 권고를 GitHub Advisory Database에 추가합니다. 데이터베이스에서 사용하는 액션을 검색해 기존 취약점에 대한 정보와 수정 방법에 대한 지침을 찾을 수 있습니다. 검색을 간소화하려면 [GitHub Advisory Database](https://github.com/advisories?query=type%3Areviewed+ecosystem%3Aactions)에서 GitHub Actions 필터를 사용하세요.

다음과 같이 리포지토리를 설정할 수 있습니다.

- 워크플로에서 사용되는 액션에 취약점 보고서가 접수되면 경고를 받습니다. 자세한 내용은 [워크플로의 액션 모니터링하기](#monitoring-the-actions-in-your-workflows)를 참고하세요.
- 워크플로에서 액션을 추가하거나 업데이트할 때 기존 권고에 대한 경고를 받습니다. 자세한 내용은 [새 워크플로나 업데이트된 워크플로에서 액션의 취약점 검사하기](#screening-actions-for-vulnerabilities-in-new-or-updated-workflows)를 참고하세요.

#### 워크플로의 액션 모니터링하기

Dependabot을 사용해 워크플로의 액션을 모니터링하고, Dependabot 경고를 활성화해 사용하는 액션에 보고된 취약점이 있을 때 알림을 받을 수 있습니다. Dependabot은 활성화된 리포지토리의 기본 브랜치를 스캔해 안전하지 않은 종속성을 탐지합니다. Dependabot은 GitHub Advisory Database에 새 권고가 추가되거나 사용하는 액션이 업데이트되면 Dependabot 경고를 생성합니다.

!!! note "Note"

    Dependabot은 유의적 버전을 사용하는 취약한 액션에 대해서만 경고를 만들며, SHA 값에 고정된 액션에 대해서는 경고를 만들지 않습니다.

개인 계정, 리포지토리 또는 조직에 대해 Dependabot 경고를 활성화할 수 있습니다. 자세한 내용은 [Dependabot 경고 구성하기](https://docs.github.com/en/code-security/how-tos/secure-your-supply-chain/secure-your-dependencies/configure-dependabot-alerts)를 참고하세요.

리포지토리의 Dependabot 탭에서 열려 있거나 닫힌 모든 Dependabot 경고와 해당 Dependabot 보안 업데이트를 볼 수 있습니다. 자세한 내용은 [Dependabot 경고 보기와 업데이트](https://docs.github.com/en/code-security/how-tos/manage-security-alerts/manage-dependabot-alerts/view-dependabot-alerts)를 참고하세요.

#### 새 워크플로나 업데이트된 워크플로에서 액션의 취약점 검사하기

워크플로를 업데이트하는 풀 리퀘스트를 열 때는 종속성 검토를 사용해 사용하는 액션의 변경이 보안에 미치는 영향을 파악하는 것이 좋습니다. 종속성 검토를 사용하면 모든 풀 리퀘스트에서 종속성 변경 사항과 이러한 변경의 보안 영향을 이해하는 데 도움이 됩니다. 풀 리퀘스트의 "Files Changed" 탭에 있는 풍부한 diff로 종속성 변경 사항을 이해하기 쉽게 시각화해 제공합니다. 종속성 검토는 다음 정보를 알려 줍니다.

- 추가, 제거 또는 업데이트된 종속성과 릴리스 날짜
- 이러한 구성 요소를 사용하는 프로젝트 수
- 이러한 종속성에 대한 취약점 데이터

워크플로 변경 사항 중 취약한 것으로 표시된 항목이 있으면 프로젝트에 추가하지 않거나 안전한 버전으로 업데이트할 수 있습니다.

종속성 검토에 대한 자세한 내용은 [종속성 검토](https://docs.github.com/en/code-security/concepts/supply-chain-security/dependency-review)를 참고하세요.

"종속성 검토 액션"은 GitHub Actions 컨텍스트 내에서 풀 리퀘스트의 차이점을 보고할 수 있는 특정 액션을 의미합니다. [`dependency-review-action`](https://github.com/actions/dependency-review-action)을 참고하세요. 리포지토리에서 종속성 검토 액션을 사용해 풀 리퀘스트에 종속성 검토를 적용할 수 있습니다. 이 액션은 풀 리퀘스트의 패키지 버전 변경으로 도입된 취약한 종속성 버전을 스캔하고 관련 보안 취약점에 대해 경고합니다. 이를 통해 풀 리퀘스트에서 무엇이 변경되는지 더 잘 파악하고 리포지토리에 취약점이 추가되는 것을 방지할 수 있습니다. 자세한 내용은 [종속성 검토](https://docs.github.com/en/code-security/concepts/supply-chain-security/dependency-review#about-the-dependency-review-action)를 참고하세요.

### 워크플로의 액션을 안전하고 최신 상태로 유지하기

Dependabot을 사용해 리포지토리에서 사용되는 액션과 재사용 가능한 워크플로에 대한 참조를 최신 상태로 유지할 수 있습니다. 액션은 자동화된 프로세스를 더 빠르고 안전하고 안정적으로 만들기 위해 버그 수정과 새로운 기능으로 자주 업데이트됩니다. Dependabot은 이를 자동으로 수행하므로 종속성을 유지 관리하는 수고를 덜어 줍니다. 자세한 내용은 [Dependabot으로 액션을 최신 상태로 유지하기](https://docs.github.com/en/code-security/how-tos/secure-your-supply-chain/secure-your-dependencies/auto-update-actions)와 [Dependabot 보안 업데이트](https://docs.github.com/en/code-security/concepts/supply-chain-security/dependabot-security-updates)를 참고하세요.

다음 기능은 워크플로의 액션을 자동으로 업데이트할 수 있습니다.

- **Dependabot 버전 업데이트**는 새 버전이 릴리스되면 액션을 최신 버전으로 업데이트하는 풀 리퀘스트를 엽니다.
- **Dependabot 보안 업데이트**는 보고된 취약점이 있는 액션을 패치된 최소 버전으로 업데이트하는 풀 리퀘스트를 엽니다.

!!! note "Note"

    - Dependabot은 `actions/checkout@v6` 또는 `actions/checkout@<commit>`처럼 GitHub 리포지토리 구문을 사용하는 GitHub Actions의 업데이트만 지원합니다. Dependabot은 로컬로 참조된 액션이나 재사용 가능한 워크플로(예: `./.github/actions/foo.yml`)를 무시합니다.
    - Dependabot은 `actions/checkout@<commit> #<tag or link>` 또는 `actions/checkout@<tag> #<tag or link>`처럼 주석이 같은 줄에 있으면 GitHub Actions의 버전 문서를 업데이트합니다.
    - 사용하는 커밋이 어떤 태그와도 연결되어 있지 않으면 Dependabot은 GitHub Actions를 최신 커밋(최신 릴리스와 다를 수 있음)으로 업데이트합니다.
    - Docker Hub 및 GitHub Packages Container 레지스트리 URL은 현재 지원되지 않습니다. 예를 들어 `docker://` 구문을 사용하는 Docker 컨테이너 액션에 대한 참조는 지원되지 않습니다.
    - Dependabot은 GitHub Actions에 대해 공개 리포지토리와 비공개 리포지토리를 모두 지원합니다. 비공개 레지스트리 구성 옵션은 [Dependabot의 프라이빗 레지스트리 접근 구성하기](https://docs.github.com/en/code-security/how-tos/secure-your-supply-chain/manage-your-dependency-security/configure-access-to-private-registries#git)의 "`git`"을 참고하세요.

Dependabot 버전 업데이트를 구성하는 방법에 대한 정보는 [Dependabot 버전 업데이트 구성하기](https://docs.github.com/en/code-security/how-tos/secure-your-supply-chain/secure-your-dependencies/configure-version-updates)를 참고하세요.

Dependabot 보안 업데이트를 구성하는 방법에 대한 정보는 [Dependabot 보안 업데이트 구성하기](https://docs.github.com/en/code-security/how-tos/secure-your-supply-chain/secure-your-dependencies/configure-security-updates)를 참고하세요.

### 만든 액션 보호하기

GitHub는 안전한 코딩을 촉진하기 위해 액션을 게시하고 유지 관리하는 사람과 취약점 보고자 간의 협업을 지원합니다. 리포지토리 보안 권고를 사용하면 공개 리포지토리의 유지 관리자가 프로젝트의 보안 취약점을 비공개로 논의하고 수정할 수 있습니다. 수정에 대해 협업한 후 리포지토리 유지 관리자는 보안 권고를 게시해 프로젝트 커뮤니티에 보안 취약점을 공개할 수 있습니다. 리포지토리 유지 관리자가 보안 권고를 게시하면 커뮤니티가 패키지 종속성을 업데이트하고 보안 취약점의 영향을 조사하기가 더 쉬워집니다.

다른 프로젝트에서 사용되는 액션을 유지 관리하는 경우 다음 GitHub 기능을 사용해 게시한 액션의 보안을 강화할 수 있습니다.

- 종속성 그래프의 종속 항목 보기를 사용해 어떤 프로젝트가 코드에 의존하는지 확인하세요. 취약점 보고서를 받으면 취약점과 수정 방법에 대해 누구와 소통해야 하는지 파악할 수 있습니다. 자세한 내용은 [리포지토리의 종속성 살펴보기](https://docs.github.com/en/code-security/how-tos/secure-your-supply-chain/secure-your-dependencies/explore-dependencies#dependents-view)를 참고하세요.
- 리포지토리 보안 권고를 사용해 보안 권고를 만들고, 임시 비공개 포크에서 비공개로 협업해 취약점을 수정하고, 패치가 릴리스되면 보안 권고를 게시해 커뮤니티에 취약점을 알리세요. 자세한 내용은 [리포지토리의 비공개 취약점 신고 구성하기](https://docs.github.com/en/code-security/how-tos/report-and-fix-vulnerabilities/configure-vulnerability-reporting/configure-for-a-repository)와 [리포지토리 보안 권고 만들기](https://docs.github.com/en/code-security/how-tos/report-and-fix-vulnerabilities/fix-reported-vulnerabilities/create-repository-advisory)를 참고하세요.
