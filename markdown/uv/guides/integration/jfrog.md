<!-- 원문: https://docs.astral.sh/uv/guides/integration/jfrog/ | uv 0.14.0 | 라이선스: MIT 또는 Apache-2.0 | 번역 상태: 완료 -->


# JFrog Artifactory

uv는 사용자 이름과 비밀번호 또는 JWT 토큰을 사용하여 JFrog Artifactory에서 패키지를 설치할 수 있습니다.

사용하려면 프로젝트에 인덱스를 추가하세요:

```toml title="pyproject.toml"
[[tool.uv.index]]
name = "private-registry"
url = "https://<organization>.jfrog.io/artifactory/api/pypi/<repository>/simple"
```

## 사용자 이름과 비밀번호로 인증하기

```console
$ export UV_INDEX_PRIVATE_REGISTRY_USERNAME="<username>"
$ export UV_INDEX_PRIVATE_REGISTRY_PASSWORD="<password>"
```

## JWT 토큰으로 인증하기

```console
$ export UV_INDEX_PRIVATE_REGISTRY_USERNAME=""
$ export UV_INDEX_PRIVATE_REGISTRY_PASSWORD="$JFROG_JWT_TOKEN"
```

!!! note

    환경 변수 이름의 `PRIVATE_REGISTRY`를 `pyproject.toml`에 정의된 실제 인덱스 이름으로 바꾸세요.

## 패키지 게시하기

인덱스 정의에 `publish-url`을 추가하세요:

```toml title="pyproject.toml"
[[tool.uv.index]]
name = "private-registry"
url = "https://<organization>.jfrog.io/artifactory/api/pypi/<repository>/simple"
publish-url = "https://<organization>.jfrog.io/artifactory/api/pypi/<repository>"
```

!!! important

    JFrog에서 `--token "$JFROG_TOKEN"`이나 `UV_PUBLISH_TOKEN`을 사용하면 401 Unauthorized 오류가 발생합니다. JFrog는
    빈 사용자 이름을 요구하지만, `--token`을 사용하면 uv가 사용자 이름으로 `__token__`을 전달하기 때문입니다.

인증하려면 토큰을 비밀번호로 전달하고 사용자 이름을 빈 문자열로 설정하세요:

```console
$ uv publish --index <index_name> -u "" -p "$JFROG_TOKEN"
```

또는 환경 변수를 설정할 수 있습니다:

```console
$ export UV_PUBLISH_USERNAME=""
$ export UV_PUBLISH_PASSWORD="$JFROG_TOKEN"
$ uv publish --index private-registry
```

!!! note

    게시용 환경 변수(`UV_PUBLISH_USERNAME`과 `UV_PUBLISH_PASSWORD`)에는 인덱스 이름이 포함되지 않습니다.
