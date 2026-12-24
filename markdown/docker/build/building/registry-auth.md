<!-- 원문: https://docs.docker.com/build/building/registry-auth/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 레지스트리 인증

Buildx는 빌드에 사용할 이미지를 가져오고 빌드 결과를 푸시할 때 Docker의 자격 증명 구성으로 인증합니다. 빌드하기 전에 레지스트리에 로그인하세요.

```console
$ docker login registry.example.com
```

자격 증명 저장소와 인증 방법은 [`docker login` 레퍼런스](https://docs.docker.com/reference/cli/docker/login/)를 참고하세요.

## 저장소와 범위별로 자격 증명 선택하기

Buildx는 특정 레지스트리 저장소와 토큰 범위에 대해 별도의 Docker 자격 증명 구성을 로드할 수 있습니다. 빌드에서 같은 레지스트리의 저장소마다, 또는 풀 요청과 푸시 요청마다 다른 자격 증명이 필요할 때 사용하세요.

각 Docker `config.json`을 `$BUILDX_CONFIG/config/<registry>[/<repository>][@<scope>[,<scope>...]]` 아래의 디렉터리에 저장합니다. `BUILDX_CONFIG`가 설정되어 있지 않으면 [구성 디렉터리 조회 순서](variables.md#buildx_config)를 사용합니다. 저장소 경로는 전체 저장소 이름과 일치해야 합니다. 범위는 `pull`과 `push` 같은 레지스트리 토큰 동작입니다.

예를 들어 기본 구성 디렉터리에는 다음이 들어 있을 수 있습니다.

```text
~/.docker/buildx/config/
└── registry.example.com/
    └── team/
        ├── app@pull/
        │   └── config.json
        └── app@pull,push/
            └── config.json
```

이 파일들을 Docker 자격 증명 구성으로 채웁니다. 예를 들어 Docker CLI의 `--config` 플래그를 사용해 풀 구성 디렉터리에 자격 증명을 저장합니다.

```console
$ docker --config \
    ~/.docker/buildx/config/registry.example.com/team/app@pull \
    login registry.example.com
```

결합된 `pull,push` 범위에는 다른 구성 디렉터리와 자격 증명을 사용합니다. Buildx는 레지스트리 전체에 대한 일치보다 저장소별 일치를 우선하고, 그다음에는 범위 동작이 더 많은 일치를 우선합니다. 구성 디렉터리 접미사의 모든 동작이 요청된 범위에 있어야 합니다.

일치하는 대안이 없으면 Buildx는 일반 Docker 자격 증명 구성을 사용합니다. 대안 일치는 인증 요청에 저장소 범위가 하나만 있을 때 적용됩니다. 여러 저장소가 관련된 요청은 일반 구성을 사용합니다.

이것은 Buildx에만 있는 호환성 메커니즘입니다. Docker 명령은 저장소나 범위에 따라 이 구성을 자동으로 선택하지 않습니다. `--config` 예제는 `docker login`이 자격 증명을 저장하는 위치만 선택합니다.
