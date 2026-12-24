<!-- 원문: https://docs.github.com/en/actions/how-tos/secure-your-work/security-harden-deployments/oidc-in-pypi | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# PyPI에서 OpenID Connect 구성하기

워크플로 안에서 OpenID Connect를 사용해 PyPI에 인증합니다.

## 개요

OpenID Connect(OIDC)를 사용하면 GitHub Actions 워크플로가 [PyPI](https://pypi.org)에 인증해 Python 패키지를 게시할 수 있습니다.

이 가이드에서는 GitHub의 OIDC를 페더레이션 ID로 신뢰하도록 PyPI를 구성하는 방법을 간략히 설명하고, [`pypa/gh-action-pypi-publish`](https://github.com/marketplace/actions/pypi-publish) 액션에서 이 구성을 사용해 API 토큰을 직접 관리하지 않고 PyPI(또는 다른 Python 패키지 리포지토리)에 패키지를 게시하는 방법을 보여 줍니다.

## 사전 요구 사항

- GitHub가 OpenID Connect(OIDC)를 사용하는 방식의 기본 개념과 그 아키텍처 및 이점을 알아보려면 [OpenID Connect](../../../concepts/security/openid-connect.md)를 참고하세요.

- 계속하기 전에 액세스 토큰이 예측 가능한 방식으로만 할당되도록 보안 전략을 계획해야 합니다. 클라우드 제공업체가 액세스 토큰을 발급하는 방식을 제어하려면, 신뢰할 수 없는 리포지토리가 클라우드 리소스의 액세스 토큰을 요청할 수 없도록 조건을 하나 이상 **반드시** 정의해야 합니다. 자세한 내용은 [OpenID Connect 레퍼런스](../../../reference/security/oidc.md#oidc-claims-used-to-define-trust-conditions-on-cloud-roles)를 참고하세요.

- Dependabot 업데이트 작업에 대해 요청된 OIDC 토큰의 `event_name` 클레임은 `dynamic`입니다. 신뢰 정책으로 GitHub Actions 워크플로만 승인하려 하고 클라우드 제공업체가 `event_name`에 대한 조건을 지원한다면, 워크플로에서 예상되는 이벤트 이름만 허용하세요. 자세한 내용은 [OpenID Connect 레퍼런스](../../../reference/security/oidc.md#oidc-claims-used-to-define-trust-conditions-on-cloud-roles)를 참고하세요.

## PyPI에 ID 제공업체 추가하기

PyPI에서 OIDC를 사용하려면, PyPI의 각 프로젝트를 그 프로젝트에 게시할 수 있는 각 리포지토리 및 워크플로 조합에 연결하는 신뢰 구성을 추가합니다.

1. PyPI에 로그인하고 구성하려는 프로젝트의 신뢰할 수 있는 게시 설정으로 이동합니다. `myproject`라는 프로젝트라면 `https://pypi.org/manage/project/myproject/settings/publishing/`에 있습니다.

1. PyPI 프로젝트와 GitHub 리포지토리(및 리포지토리 안의 워크플로) 사이에 신뢰 관계를 구성합니다. 예를 들어 GitHub 리포지토리가 `myorg/myproject`에 있고 릴리스 워크플로가 `release` 환경과 함께 `release.yml`에 정의되어 있다면, PyPI의 신뢰할 수 있는 게시자에 다음 설정을 사용해야 합니다.

    !!! note "Note"

        이 값들을 주의해서 입력하세요. 잘못된 사용자, 리포지토리, 워크플로에 PyPI 프로젝트에 게시할 수 있는 권한을 주는 것은 API 토큰을 공유하는 것과 같습니다.

    - 소유자: `myorg`
    - 리포지토리 이름: `myproject`
    - 워크플로 이름: `release.yml`
    - (선택 사항) GitHub Actions 환경 이름: `release`

## GitHub Actions 워크플로 업데이트하기

신뢰할 수 있는 게시자를 PyPI에 등록했으면, 신뢰할 수 있는 게시를 사용하도록 릴리스 워크플로를 업데이트할 수 있습니다.

!!! note "Note"

    워크플로나 OIDC 정책에서 환경을 사용할 때는 추가 보안을 위해 환경에 보호 규칙을 추가하는 것을 권장합니다. 예를 들어 환경에 배포 규칙을 구성해 어떤 브랜치와 태그가 환경에 배포하거나 환경 시크릿에 접근할 수 있는지 제한할 수 있습니다. 자세한 내용은 [배포용 환경 관리하기](../../deploy/configure-and-manage-deployments/manage-environments.md)를 참고하세요.

[`pypa/gh-action-pypi-publish`](https://github.com/marketplace/actions/pypi-publish) 액션은 신뢰할 수 있는 게시를 기본 지원합니다. 이를 활성화하려면 액션이 들어 있는 작업에 `id-token: write` 권한을 주고 `username`과 `password`를 생략하면 됩니다.

다음 예제는 `pypa/gh-action-pypi-publish` 액션을 사용해 OIDC 토큰을 PyPI API 토큰으로 교환하고, 이를 사용해 패키지의 릴리스 배포판을 PyPI에 업로드합니다.

```yaml
# This workflow uses actions that are not certified by GitHub.
# They are provided by a third-party and are governed by
# separate terms of service, privacy policy, and support
# documentation.
jobs:
  release-build:
    runs-on: ubuntu-latest

    steps:
      - uses: actions/checkout@v6

      - uses: actions/setup-python@v5
        with:
          python-version: "3.x"

      - name: build release distributions
        run: |
          # NOTE: put your own distribution build steps here.
          python -m pip install build
          python -m build

      - name: upload windows dists
        uses: actions/upload-artifact@v4
        with:
          name: release-dists
          path: dist/

  pypi-publish:
    runs-on: ubuntu-latest
    needs:
      - release-build
    permissions:
      id-token: write

    steps:
      - name: Retrieve release distributions
        uses: actions/download-artifact@v5
        with:
          name: release-dists
          path: dist/

      - name: Publish release distributions to PyPI
        uses: pypa/gh-action-pypi-publish@3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f
```
