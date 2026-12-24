<!-- 원문: https://docs.astral.sh/uv/concepts/authentication/git/ | uv 0.14.0 | 라이선스: MIT 또는 Apache-2.0 | 번역 상태: 완료 -->

# Git 자격 증명

uv를 사용하면 SSH나 HTTP 인증으로 비공개 Git 저장소에서 패키지를 설치할 수 있습니다.

## SSH 인증

SSH 키로 인증하려면 `ssh://` 프로토콜을 사용하세요:

- `git+ssh://git@<hostname>/...` (e.g., `git+ssh://git@github.com/astral-sh/uv`)
- `git+ssh://git@<host>/...` (e.g., `git+ssh://git@github.com-key-2/astral-sh/uv`)

SSH 인증에는 사용자 이름 `git`을 사용해야 합니다.

SSH를 구성하는 방법은
[GitHub SSH 문서](https://docs.github.com/en/authentication/connecting-to-github-with-ssh/about-ssh)를
참조하세요.

### HTTP 인증

비밀번호나 토큰을 사용하여 HTTP Basic 인증으로 인증하려면 다음과 같이 합니다:

- `git+https://<user>:<token>@<hostname>/...` (e.g.,
  `git+https://git:github_pat_asdf@github.com/astral-sh/uv`)
- `git+https://<token>@<hostname>/...` (e.g., `git+https://github_pat_asdf@github.com/astral-sh/uv`)
- `git+https://<user>@<hostname>/...` (e.g., `git+https://git@github.com/astral-sh/uv`)

!!! note

    GitHub 개인용 액세스 토큰을 사용할 때 사용자 이름은 임의의 값이어도 됩니다. GitHub에서는 이와 같은 URL에 계정 이름과
    비밀번호를 사용할 수 없지만, 다른 호스트에서는 가능할 수 있습니다.

URL에 자격 증명이 없고 인증이 필요하면 [Git 자격 증명 도우미](#git-credential-helpers)를 조회합니다.

## 자격 증명의 유지

`uv add`를 사용할 때 uv는 Git 자격 증명을 `pyproject.toml`이나 `uv.lock`에 _저장하지 않습니다_. 이러한 파일은 소스
관리와 배포판에 포함되는 경우가 많으므로 자격 증명을 포함하는 것은 일반적으로 안전하지 않습니다.

Git 자격 증명 도우미가 구성되어 있으면 자격 증명이 자동으로 저장되어 이후에 의존성을 성공적으로 가져올 수 있습니다.
하지만 Git 자격 증명 도우미가 없거나 자격 증명이 준비되지 않은 머신에서 프로젝트를 사용하면 uv가 의존성을 가져오지
못합니다.

`uv add`에 `--raw` 옵션을 전달하여 uv가 Git 자격 증명을 강제로 저장하게 _할 수도 있습니다_. 하지만 대신
[자격 증명 도우미](#git-credential-helpers)를 설정하는 것을 강력히 권장합니다.

## Git 자격 증명 도우미

Git 자격 증명 도우미는 Git 자격 증명을 저장하고 가져오는 데 사용됩니다. 자세한 내용은
[Git 문서](https://git-scm.com/doc/credential-helpers)를 참조하세요.

GitHub를 사용한다면 자격 증명 도우미를 설정하는 가장 간단한 방법은
[`gh` CLI를 설치](https://github.com/cli/cli#installation)하고 다음을 사용하는 것입니다:

```console
$ gh auth login
```

자세한 내용은 [`gh auth login`](https://cli.github.com/manual/gh_auth_login) 문서를 참조하세요.

!!! note

    `gh auth login`을 대화형으로 사용하면 자격 증명 도우미가 자동으로 구성됩니다. 하지만 uv
    [GitHub Actions 가이드](../../guides/integration/github.md#private-repos)에서처럼
    `gh auth login --with-token`을 사용할 때는, 자격 증명 도우미를 구성하기 위해 이후에
    [`gh auth setup-git`](https://cli.github.com/manual/gh_auth_setup-git) 명령을 실행해야 합니다.
