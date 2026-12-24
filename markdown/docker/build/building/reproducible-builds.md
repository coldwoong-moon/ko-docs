<!-- 원문: https://docs.docker.com/build/building/reproducible-builds/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 재현 가능한 빌드

이미지를 재현하려면 입력과 빌드 출력이 일관되어야 합니다. [베이스 이미지를 다이제스트에 고정](best-practices.md#pin-base-image-versions)하고, 고정된 의존성 버전을 사용하고, 빌드 명령이 결정적인 출력을 만들게 하세요. BuildKit은 원격 내려받기를 고정하고 타임스탬프를 정규화할 수도 있습니다.

## HTTP 내려받기를 레지스트리 blob에 고정하기

소스 정책은 HTTP 내려받기를 컨테이너 레지스트리에 저장된 단일 blob으로 대체할 수 있습니다. blob의 다이제스트와 함께 `docker-image+blob://` 식별자를 사용합니다. BuildKit은 그 blob을 이미지 레이어로 추출하지 않고 파일로 내려받습니다.

예를 들어 아카이브를 레지스트리에 업로드한 뒤 이 규칙을 사용하면, 기존 Dockerfile의 HTTP `ADD` 지시어를 유지하면서 보관된 복사본을 가져올 수 있습니다. 정책을 `policy.json`으로 저장합니다.

```json
{
  "rules": [
    {
      "action": "CONVERT",
      "selector": {
        "identifier": "https://example.com/source.tar.gz"
      },
      "updates": {
        "identifier": "docker-image+blob://registry.example.com/archive/source@sha256:<BLOB_DIGEST>",
        "attrs": {
          "http.filename": "source.tar.gz"
        }
      }
    }
  ]
}
```

`<BLOB_DIGEST>`를 이미지 매니페스트 다이제스트가 아니라 업로드한 파일의 blob 다이제스트로 바꾸세요. blob은 레지스트리 저장소에 이미 있어야 합니다.

빌드에 정책을 적용합니다.

```console
$ EXPERIMENTAL_BUILDKIT_SOURCE_POLICY=./policy.json docker buildx build .
```

## 빌드 타임스탬프 설정하기

`SOURCE_DATE_EPOCH` 빌드 인수는 이미지 메타데이터와, `local` 익스포터와 `tar` 익스포터로 내보낸 파일의 타임스탬프를 설정합니다. Unix 타임스탬프를 초 단위로 전달합니다.

```console
$ docker buildx build --build-arg SOURCE_DATE_EPOCH=1704067200 .
```

이미지 레이어 안의 파일 타임스탬프도 정규화하려면 [`rewrite-timestamp` 익스포터 옵션](../exporters/image-registry.md)을 설정합니다.

```console
$ docker buildx build --build-arg SOURCE_DATE_EPOCH=1704067200 \
    --output type=image,name=<registry>/<image>,push=true,rewrite-timestamp=true .
```

### Dockerfile에서 기본값 정의하기

첫 번째 `FROM` 지시어 앞에서 `SOURCE_DATE_EPOCH`를 전역 인수로 정의할 수 있습니다.

```dockerfile
# syntax=docker/dockerfile:1
ARG SOURCE_DATE_EPOCH=1704067200
FROM alpine
```

호출자가 명시적으로 제공한 값은 Dockerfile의 기본값보다 우선합니다.

### 빌드 컨텍스트에서 타임스탬프 도출하기

기본 빌드 컨텍스트에서 타임스탬프를 도출하려면 `SOURCE_DATE_EPOCH=context`를 설정합니다.

- Git 컨텍스트는 커밋 타임스탬프를 사용합니다.
- HTTP 컨텍스트는 `Last-Modified` 헤더를 사용합니다. 이 헤더가 없는 아카이브의 경우 BuildKit은 가장 최신 아카이브 항목의 수정 시간을 사용합니다.
- 로컬 컨텍스트는 로컬 디렉터리로 전달된 체크아웃된 Git 저장소를 포함해 `SOURCE_DATE_EPOCH`를 설정하지 않은 상태로 둡니다.

`--build-arg SOURCE_DATE_EPOCH=context`를 전달하거나 첫 번째 `FROM` 지시어 앞에서 `ARG SOURCE_DATE_EPOCH=context`를 정의합니다. 로컬 컨텍스트에는 대신 숫자 타임스탬프를 전달하세요.

CI 예제는 [GitHub Actions로 재현 가능한 빌드 만들기](../ci/github-actions/reproducible-builds.md)를 참고하세요.
