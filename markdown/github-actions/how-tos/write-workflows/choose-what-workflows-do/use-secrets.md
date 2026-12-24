<!-- 원문: https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/use-secrets | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# GitHub Actions에서 시크릿 사용하기

GitHub Actions 워크플로를 위해 리포지토리, 환경, 조직 수준에서 시크릿을 만드는 방법을 알아봅니다.

## 리포지토리의 시크릿 만들기

GitHub에서 조직 리포지토리의 시크릿이나 변수를 만들려면 `write` 권한이 있어야 합니다. 개인 계정 리포지토리의 경우 리포지토리 협업자여야 합니다.

=== "Web browser"

    1. GitHub에서 리포지토리의 기본 페이지로 이동합니다.
    1. 리포지토리 이름 아래에서 **Settings**를 클릭합니다. "Settings" 탭이 보이지 않으면 **![더 보기](../../../../../github-actions/img/octicon-kebab-horizontal.svg){width="16"}** 드롭다운 메뉴를 선택한 다음 **Settings**를 클릭합니다.

        ![탭이 보이는 리포지토리 헤더의 스크린샷. "Settings" 탭이 진한 주황색 윤곽선으로 강조되어 있습니다.](../../../../../github-actions/img/help/repository/repo-actions-settings.png.webp)

    1. 사이드바의 "Security and quality" 섹션에서 **Secrets and variables**를 선택한 다음 **Actions**를 클릭합니다.
    1. **Secrets** 탭을 클릭합니다.
        !["Actions secrets and variables" 페이지의 스크린샷. "Secrets" 탭이 진한 주황색 윤곽선으로 표시되어 있습니다.](../../../../../github-actions/img/help/repository/actions-secrets-tab.png.webp)
    1. **New repository secret**을 클릭합니다.
    1. **Name** 필드에 시크릿의 이름을 입력합니다.
    1. **Secret** 필드에 시크릿의 값을 입력합니다.
    1. **Add secret**을 클릭합니다.

    리포지토리에 환경 시크릿이 있거나 상위 조직의 시크릿에 접근할 수 있으면 그 시크릿도 이 페이지에 나열됩니다.

=== "GitHub CLI"

    리포지토리 시크릿을 추가하려면 `gh secret set` 하위 명령을 사용합니다. `secret-name`을 시크릿의 이름으로 바꾸세요.

    ```shell
    gh secret set SECRET_NAME
    ```

    CLI가 시크릿 값을 입력하라는 메시지를 표시합니다. 또는 파일에서 시크릿 값을 읽을 수 있습니다.

    ```shell
    gh secret set SECRET_NAME < secret.txt
    ```

    리포지토리의 모든 시크릿을 나열하려면 `gh secret list` 하위 명령을 사용합니다.

## 환경의 시크릿 만들기

개인 계정 리포지토리에서 환경의 시크릿이나 변수를 만들려면 리포지토리 소유자여야 합니다. 조직 리포지토리에서 환경의 시크릿이나 변수를 만들려면 `admin` 권한이 있어야 합니다. 환경에 대한 자세한 내용은 [배포용 환경 관리하기](../../deploy/configure-and-manage-deployments/manage-environments.md)를 참고하세요.

=== "Web browser"

    1. GitHub에서 리포지토리의 기본 페이지로 이동합니다.
    1. 리포지토리 이름 아래에서 **Settings**를 클릭합니다. "Settings" 탭이 보이지 않으면 **![더 보기](../../../../../github-actions/img/octicon-kebab-horizontal.svg){width="16"}** 드롭다운 메뉴를 선택한 다음 **Settings**를 클릭합니다.

        ![탭이 보이는 리포지토리 헤더의 스크린샷. "Settings" 탭이 진한 주황색 윤곽선으로 강조되어 있습니다.](../../../../../github-actions/img/help/repository/repo-actions-settings.png.webp)

    1. 왼쪽 사이드바에서 **Environments**를 클릭합니다.
    1. 시크릿을 추가할 환경을 클릭합니다.
    1. **Environment secrets** 아래에서 **Add secret**을 클릭합니다.
    1. **Name** 입력 상자에 시크릿의 이름을 입력합니다.
    1. 시크릿의 값을 입력합니다.
    1. **Add secret**을 클릭합니다.

=== "GitHub CLI"

    환경의 시크릿을 추가하려면 `--env` 또는 `-e` 플래그 뒤에 환경 이름을 붙여 `gh secret set` 하위 명령을 사용합니다.

    ```shell
    gh secret set --env ENV_NAME SECRET_NAME
    ```

    환경의 모든 시크릿을 나열하려면 `--env` 또는 `-e` 플래그 뒤에 환경 이름을 붙여 `gh secret list` 하위 명령을 사용합니다.

    ```shell
    gh secret list --env ENV_NAME
    ```

## 조직의 시크릿 만들기

!!! note "Note"

    GitHub Free에서는 비공개 리포지토리가 조직 수준 시크릿과 변수에 접근할 수 없습니다. GitHub 구독을 업그레이드하는 방법에 대한 자세한 내용은 [계정 요금제 업그레이드하기](https://docs.github.com/en/billing/how-tos/manage-plan-and-licenses/upgrade-plan)를 참고하세요.

조직에서 시크릿이나 변수를 만들 때 정책을 사용해 리포지토리별로 접근을 제한할 수 있습니다. 예를 들어 모든 리포지토리에 접근 권한을 부여하거나, 비공개 리포지토리 또는 지정한 리포지토리 목록으로만 접근을 제한할 수 있습니다.

조직 소유자는 조직 수준에서 시크릿이나 변수를 만들 수 있습니다.

=== "Web browser"

    1. GitHub에서 조직의 기본 페이지로 이동합니다.
    1. 조직 이름 아래에서 **Settings**를 클릭합니다. "Settings" 탭이 보이지 않으면 **![더 보기](../../../../../github-actions/img/octicon-kebab-horizontal.svg){width="16"}** 드롭다운 메뉴를 선택한 다음 **Settings**를 클릭합니다.

        ![조직 프로필의 탭 스크린샷. "Settings" 탭이 진한 주황색 윤곽선으로 표시되어 있습니다.](../../../../../github-actions/img/help/discussions/org-settings-global-nav-update.png.webp)

    1. 사이드바의 "Security and quality" 섹션에서 **Secrets and variables**를 선택한 다음 **Actions**를 클릭합니다.
    1. **Secrets** 탭을 클릭합니다.

        !["Actions secrets and variables" 페이지의 스크린샷. "Secrets" 탭이 진한 주황색 윤곽선으로 표시되어 있습니다.](../../../../../github-actions/img/help/repository/actions-secrets-tab.png.webp)

    1. **New organization secret**을 클릭합니다.
    1. **Name** 입력 상자에 시크릿의 이름을 입력합니다.
    1. 시크릿의 **Value**를 입력합니다.
    1. **Repository access** 드롭다운 목록에서 접근 정책을 선택합니다.
    1. **Add secret**을 클릭합니다.

=== "GitHub CLI"

    !!! note "Note"

        기본적으로 GitHub CLI는 `repo`와 `read:org` 범위로 인증합니다. 조직 시크릿을 관리하려면 `admin:org` 범위도 추가로 승인해야 합니다.

        ```shell
        gh auth login --scopes "admin:org"
        ```

    조직의 시크릿을 추가하려면 `--org` 또는 `-o` 플래그 뒤에 조직 이름을 붙여 `gh secret set` 하위 명령을 사용합니다.

    ```shell
    gh secret set --org ORG_NAME SECRET_NAME
    ```

    기본적으로 시크릿은 비공개 리포지토리에서만 사용할 수 있습니다. 조직 안의 모든 리포지토리에서 시크릿을 사용할 수 있게 지정하려면 `--visibility` 또는 `-v` 플래그를 사용합니다.

    ```shell
    gh secret set --org ORG_NAME SECRET_NAME --visibility all
    ```

    조직 안의 선택한 리포지토리에서 시크릿을 사용할 수 있게 지정하려면 `--repos` 또는 `-r` 플래그를 사용합니다.

    ```shell
    gh secret set --org ORG_NAME SECRET_NAME --repos REPO-NAME-1, REPO-NAME-2
    ```

    조직의 모든 시크릿을 나열하려면 `--org` 또는 `-o` 플래그 뒤에 조직 이름을 붙여 `gh secret list` 하위 명령을 사용합니다.

    ```shell
    gh secret list --org ORG_NAME
    ```

## 조직 수준 시크릿에 대한 접근 검토하기

조직의 시크릿에 어떤 접근 정책이 적용되고 있는지 확인할 수 있습니다.

1. GitHub에서 조직의 기본 페이지로 이동합니다.
1. 조직 이름 아래에서 **Settings**를 클릭합니다. "Settings" 탭이 보이지 않으면 **![더 보기](../../../../../github-actions/img/octicon-kebab-horizontal.svg){width="16"}** 드롭다운 메뉴를 선택한 다음 **Settings**를 클릭합니다.

    ![조직 프로필의 탭 스크린샷. "Settings" 탭이 진한 주황색 윤곽선으로 표시되어 있습니다.](../../../../../github-actions/img/help/discussions/org-settings-global-nav-update.png.webp)

1. 사이드바의 "Security and quality" 섹션에서 **Secrets and variables**를 선택한 다음 **Actions**를 클릭합니다.
1. 시크릿 목록에는 구성된 권한과 정책이 표시됩니다. 각 시크릿에 구성된 권한에 대한 세부 정보를 보려면 **Update**를 클릭합니다.

## 워크플로에서 시크릿 사용하기

!!! note "Note"

    - `GITHUB_TOKEN`을 제외하고, 포크된 리포지토리에서 워크플로가 트리거되면 시크릿은 러너에 전달되지 않습니다.
    - 시크릿은 재사용 가능한 워크플로에 자동으로 전달되지 않습니다. 자세한 내용은 [워크플로 재사용하기](../../reuse-automations/reuse-workflows.md#passing-inputs-and-secrets-to-a-reusable-workflow)를 참고하세요.
    - Dependabot 이벤트로 트리거된 워크플로에서는 시크릿을 사용할 수 없습니다. 자세한 내용은 [GitHub Actions에서 Dependabot 문제 해결하기](https://docs.github.com/en/code-security/reference/supply-chain-security/troubleshoot-dependabot/dependabot-on-actions#accessing-secrets)를 참고하세요.
        *
        GitHub Actions 워크플로가 OpenID Connect(OIDC)를 지원하는 클라우드 제공업체의 리소스에 접근해야 한다면, 워크플로가 클라우드 제공업체에 직접 인증하도록 구성할 수 있습니다. 그러면 이러한 자격 증명을 수명이 긴 시크릿으로 저장하지 않아도 되며 다른 보안상의 이점도 얻을 수 있습니다. 자세한 내용은 [OpenID Connect](../../../concepts/security/openid-connect.md)를 참고하세요.

!!! warning "Warning"

    `::add-mask::VALUE`를 사용해 GitHub 시크릿이 아닌 모든 민감한 정보를 마스킹하세요. 그러면 값이 시크릿으로 취급되어 로그에서 가려집니다.

액션에 시크릿을 입력이나 환경 변수로 제공하려면 `secrets` 컨텍스트를 사용해 리포지토리에 만든 시크릿에 접근할 수 있습니다. 자세한 내용은 [컨텍스트 레퍼런스](../../../reference/workflows-and-actions/contexts.md)와 [GitHub Actions 워크플로 구문](../../../reference/workflows-and-actions/workflow-syntax.md)을 참고하세요.

```yaml
steps:
  - name: Hello world action
    with: # Set the secret as an input
      super_secret: ${{ secrets.SuperSecret }}
    env: # Or as an environment variable
      super_secret: ${{ secrets.SuperSecret }}
```

`if:` 조건에서는 시크릿을 직접 참조할 수 없습니다. 대신 시크릿을 작업 수준 환경 변수로 설정한 다음, 그 환경 변수를 참조해 작업의 단계를 조건에 따라 실행하는 방법을 고려하세요. 자세한 내용은 [컨텍스트 레퍼런스](../../../reference/workflows-and-actions/contexts.md#context-availability)와 [`jobs.<job_id>.steps[*].if`](../../../reference/workflows-and-actions/workflow-syntax.md#jobsjob_idstepsif)를 참고하세요.

시크릿이 설정되지 않았으면 시크릿을 참조하는 표현식(예제의 `${{ secrets.SuperSecret }}` 등)의 반환 값은 빈 문자열입니다.

가능하면 명령줄로 프로세스 사이에 시크릿을 전달하지 마세요. 명령줄 프로세스는 다른 사용자가 볼 수 있거나(`ps` 명령 사용) [보안 감사 이벤트](https://docs.microsoft.com/windows-server/identity/ad-ds/manage/component-updates/command-line-process-auditing)에 기록될 수 있습니다. 시크릿을 보호하려면 환경 변수, `STDIN`, 또는 대상 프로세스가 지원하는 다른 메커니즘을 사용하는 것을 고려하세요.

명령줄에서 시크릿을 꼭 전달해야 한다면 올바른 인용 규칙에 따라 시크릿을 감싸세요. 시크릿에는 의도치 않게 셸에 영향을 줄 수 있는 특수 문자가 들어 있는 경우가 많습니다. 이러한 특수 문자를 이스케이프하려면 환경 변수를 따옴표로 감싸세요. 예를 들면 다음과 같습니다.

### Bash를 사용하는 예제

```yaml
steps:
  - shell: bash
    env:
      SUPER_SECRET: ${{ secrets.SuperSecret }}
    run: |
      example-command "$SUPER_SECRET"
```

### PowerShell을 사용하는 예제

```yaml
steps:
  - shell: pwsh
    env:
      SUPER_SECRET: ${{ secrets.SuperSecret }}
    run: |
      example-command "$env:SUPER_SECRET"
```

### Cmd.exe를 사용하는 예제

```yaml
steps:
  - shell: cmd
    env:
      SUPER_SECRET: ${{ secrets.SuperSecret }}
    run: |
      example-command "%SUPER_SECRET%"
```

## 큰 시크릿 저장하기

48KB보다 큰 시크릿을 사용하려면, 시크릿을 리포지토리에 저장하고 복호화 암호를 GitHub에 시크릿으로 저장하는 우회 방법을 사용할 수 있습니다. 예를 들어 `gpg`를 사용해 시크릿이 들어 있는 파일을 로컬에서 암호화한 다음, 암호화된 파일을 GitHub의 리포지토리에 체크인할 수 있습니다. 자세한 내용은 [gpg 매뉴얼 페이지](https://www.gnupg.org/gph/de/manual/r1023.html)를 참고하세요.

!!! warning "Warning"

    워크플로가 실행될 때 시크릿이 출력되지 않도록 주의하세요. 이 우회 방법을 사용하면 GitHub는 로그에 출력되는 시크릿을 가리지 않습니다.

1. 터미널에서 다음 명령을 실행해 `gpg`와 AES256 암호 알고리즘으로 시크릿이 들어 있는 파일을 암호화합니다. 이 예제에서 `my_secret.json`은 시크릿이 들어 있는 파일입니다.

    ```shell
    gpg --symmetric --cipher-algo AES256 my_secret.json
    ```

1. 암호를 입력하라는 메시지가 표시됩니다. 이 암호를 값으로 사용하는 새 시크릿을 GitHub에 만들어야 하므로 암호를 기억해 두세요.

1. 암호가 들어 있는 새 시크릿을 만듭니다. 예를 들어 `LARGE_SECRET_PASSPHRASE`라는 이름으로 새 시크릿을 만들고, 시크릿의 값을 위 단계에서 사용한 암호로 설정합니다.

1. 암호화된 파일을 리포지토리의 경로에 복사하고 커밋합니다. 이 예제에서 암호화된 파일은 `my_secret.json.gpg`입니다.

    !!! warning "Warning"

        암호화되지 않은 `my_secret.json` 파일이 **아니라**, 파일 확장자가 `.gpg`로 끝나는 암호화된 `my_secret.json.gpg` 파일을 복사해야 합니다.

    ```shell
    git add my_secret.json.gpg
    git commit -m "Add new secret JSON file"
    ```

1. 시크릿 파일을 복호화하는 셸 스크립트를 리포지토리에 만듭니다. 이 예제에서 스크립트의 이름은 `decrypt_secret.sh`입니다.

    ```shell
    #!/bin/sh

    # Decrypt the file
    mkdir $HOME/secrets
    # --batch to prevent interactive command
    # --yes to assume "yes" for questions
    gpg --quiet --batch --yes --decrypt --passphrase="$LARGE_SECRET_PASSPHRASE" \
    --output $HOME/secrets/my_secret.json my_secret.json.gpg
    ```

1. 리포지토리에 체크인하기 전에 셸 스크립트가 실행 가능한지 확인합니다.

    ```shell
    chmod +x decrypt_secret.sh
    git add decrypt_secret.sh
    git commit -m "Add new decryption script"
    git push
    ```

1. GitHub Actions 워크플로에서 `step`을 사용해 셸 스크립트를 호출하고 시크릿을 복호화합니다. 워크플로가 실행되는 환경에 리포지토리의 사본을 두려면 [`actions/checkout`](https://github.com/actions/checkout) 액션을 사용해야 합니다. `run` 명령에서 리포지토리 루트를 기준으로 셸 스크립트를 참조합니다.

    ```yaml
    name: Workflows with large secrets

    on: push

    jobs:
      my-job:
        name: My Job
        runs-on: ubuntu-latest
        steps:
          - uses: actions/checkout@v6
          - name: Decrypt large secret
            run: ./decrypt_secret.sh
            env:
              LARGE_SECRET_PASSPHRASE: ${{ secrets.LARGE_SECRET_PASSPHRASE }}
          # This command is just an example to show your secret being printed
          # Ensure you remove any print statements of your secrets. GitHub does
          # not hide secrets that use this workaround.
          - name: Test printing your secret (Remove this step in production)
            run: cat $HOME/secrets/my_secret.json
    ```

## Base64 바이너리 블롭을 시크릿으로 저장하기

Base64 인코딩을 사용해 작은 바이너리 블롭을 시크릿으로 저장할 수 있습니다. 그런 다음 워크플로에서 시크릿을 참조하고 디코딩해 러너에서 사용할 수 있습니다. 크기 제한은 [시크릿 레퍼런스](../../../reference/security/secrets.md#limits-for-secrets)를 참고하세요.

!!! note "Note"

    - Base64는 바이너리를 텍스트로 변환할 뿐이며, 실제 암호화를 대신하지 않습니다.
    - 다른 셸을 사용하면 시크릿을 파일로 디코딩하는 명령이 다를 수 있습니다. Windows 러너에서는 위의 `run` 단계에 있는 명령을 사용할 수 있도록 `shell: bash`로 [bash 셸을 사용](../../../reference/workflows-and-actions/workflow-syntax.md#jobsjob_idstepsshell)하는 것을 권장합니다.

1. `base64`를 사용해 파일을 Base64 문자열로 인코딩합니다. 예를 들면 다음과 같습니다.

    macOS에서는 다음과 같이 실행할 수 있습니다.

    ```shell
    base64 -i cert.der -o cert.base64
    ```

    Linux에서는 다음과 같이 실행할 수 있습니다.

    ```shell
    base64 -w 0 cert.der > cert.base64
    ```

1. Base64 문자열이 들어 있는 시크릿을 만듭니다. 예를 들면 다음과 같습니다.

    ```shell
    $ gh secret set CERTIFICATE_BASE64 < cert.base64
    ✓ Set secret CERTIFICATE_BASE64 for octocat/octorepo
    ```

1. 러너에서 Base64 문자열에 접근하려면 시크릿을 `base64 --decode`로 파이프합니다. 예를 들면 다음과 같습니다.

    ```yaml
    name: Retrieve Base64 secret
    on:
      push:
        branches: [ octo-branch ]
    jobs:
      decode-secret:
        runs-on: ubuntu-latest
        steps:
          - uses: actions/checkout@v6
          - name: Retrieve the secret and decode it to a file
            env:
              CERTIFICATE_BASE64: ${{ secrets.CERTIFICATE_BASE64 }}
            run: |
              echo $CERTIFICATE_BASE64 | base64 --decode > cert.der
          - name: Show certificate information
            run: |
              openssl x509 -in cert.der -inform DER -text -noout
    ```

## 다음 단계

레퍼런스 정보는 [시크릿 레퍼런스](../../../reference/security/secrets.md)를 참고하세요.
