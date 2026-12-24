<!-- 원문: https://docs.docker.com/build/cache/invalidation/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 빌드 캐시 무효화

이미지를 빌드할 때 Docker는 Dockerfile의 지시어를 지정된 순서대로 하나씩 실행합니다. 각 지시어에 대해 [빌더](../builders/index.md)는 빌드 캐시에서 그 지시어를 재사용할 수 있는지 확인합니다.

## 일반 규칙

빌드 캐시 무효화의 기본 규칙은 다음과 같습니다.

- 빌더는 먼저 베이스 이미지가 이미 캐시되어 있는지 확인합니다. 뒤따르는 각 지시어는 캐시된 레이어와 비교됩니다. 지시어와 정확히 일치하는 캐시된 레이어가 없으면 캐시가 무효화됩니다.

- 대부분의 경우 Dockerfile 지시어를 해당하는 캐시된 레이어와 비교하는 것으로 충분합니다. 하지만 일부 지시어에는 추가 확인과 설명이 필요합니다.

- `ADD`와 `COPY` 지시어, 그리고 바인드 마운트를 사용하는 `RUN` 지시어(`RUN --mount=type=bind`)의 경우 빌더는 파일 메타데이터로 캐시 체크섬을 계산해 캐시가 유효한지 판단합니다. 캐시를 조회할 때 관련된 파일 가운데 하나라도 파일 메타데이터가 바뀌었으면 캐시가 무효화됩니다.

    캐시 체크섬을 계산할 때 파일의 수정 시간(`mtime`)은 고려하지 않습니다. 복사된 파일의 `mtime`만 바뀌었다면 캐시는 무효화되지 않습니다.

- `ADD`와 `COPY` 명령을 제외하면, 캐시 확인은 캐시 일치를 판단하기 위해 컨테이너 안의 파일을 살펴보지 않습니다. 예를 들어 `RUN apt-get -y update` 명령을 처리할 때 컨테이너에서 업데이트된 파일은 캐시 적중 여부를 판단하는 데 검사되지 않습니다. 이 경우 명령 문자열 자체만으로 일치하는 항목을 찾습니다.

캐시가 무효화되면 뒤따르는 모든 Dockerfile 명령이 새 이미지를 생성하고 캐시는 사용되지 않습니다.

빌드에 여러 레이어가 있고 빌드 캐시를 재사용할 수 있게 하려면, 가능한 한 변경 빈도가 낮은 지시어부터 높은 지시어 순으로 배치하세요.

## WORKDIR과 SOURCE_DATE_EPOCH

`WORKDIR` 지시어는 캐시 유효성을 판단할 때 `SOURCE_DATE_EPOCH` 빌드 인수를 따릅니다. 빌드 사이에 `SOURCE_DATE_EPOCH`를 바꾸면 `WORKDIR`과 뒤따르는 모든 지시어의 캐시가 무효화됩니다.

`SOURCE_DATE_EPOCH`는 빌드 중에 만들어진 파일의 타임스탬프를 설정합니다. 이 값을 Git 커밋 타임스탬프 같은 동적인 값으로 설정하면 커밋마다 캐시가 깨집니다. 빌드 출처를 추적할 때는 예상된 동작입니다.

캐시를 자주 무효화하지 않으면서 재현 가능한 빌드를 하려면 고정된 타임스탬프를 사용합니다.

```console
$ docker build --build-arg SOURCE_DATE_EPOCH=0 .
```

## RUN 지시어

`RUN` 지시어의 캐시는 빌드 사이에 자동으로 무효화되지 않습니다. Dockerfile에 `curl`을 설치하는 단계가 있다고 합시다.

```dockerfile
FROM alpine:3.23 AS install
RUN apk add curl
```

이것이 이미지의 `curl` 버전이 항상 최신이라는 뜻은 아닙니다. 일주일 뒤에 이미지를 다시 빌드해도 이전과 같은 패키지를 받습니다. `RUN` 지시어를 강제로 다시 실행하려면 다음 방법을 사용할 수 있습니다.

- 앞에 있는 레이어가 바뀌게 합니다.
- 빌드하기 전에 [`docker builder prune`](https://docs.docker.com/reference/cli/docker/builder/prune/)으로 빌드 캐시를 비웁니다.
- `--no-cache`나 `--no-cache-filter` 옵션을 사용합니다.

`--no-cache-filter` 옵션을 사용하면 캐시를 무효화할 특정 빌드 단계를 지정할 수 있습니다.

```console
$ docker build --no-cache-filter install .
```

## 빌드 시크릿

빌드 시크릿의 내용은 빌드 캐시에 포함되지 않습니다. 시크릿의 값을 바꿔도 캐시가 무효화되지 않습니다.

시크릿 값을 바꾼 뒤 캐시를 강제로 무효화하려면, 시크릿을 바꿀 때 함께 바꾸는 임의의 값을 빌드 인수로 전달하면 됩니다. 빌드 인수는 캐시 무효화를 일으킵니다.

```dockerfile
FROM alpine
ARG CACHEBUST
RUN --mount=type=secret,id=TOKEN,env=TOKEN \
    some-command ...
```

```console
$ TOKEN="tkn_pat123456" docker build --secret id=TOKEN --build-arg CACHEBUST=1 .
```

ID와 마운트 경로 같은 시크릿의 속성은 캐시 체크섬에 포함되며, 바뀌면 캐시가 무효화됩니다.
