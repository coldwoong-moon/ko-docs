<!-- 원문: https://docs.docker.com/extensions/extensions-sdk/build/minimal-frontend-extension/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 간단한 확장 만들기

확장을 만들기 시작하려면 먼저 확장의 소스 코드부터 확장에 필요한 전용 파일까지 여러 파일이 들어 있는 디렉터리가 필요합니다. 이 페이지에서는 순수 HTML 기반의 최소 프런트엔드 확장을 설정하는 방법을 설명합니다.

시작하기 전에 최신 버전의 [Docker Desktop](https://docs.docker.com/desktop/release-notes/)이 설치되어 있는지 확인하세요.

> 팁
>
> 새 확장의 코드베이스를 시작하려는 경우, [빠른 시작 가이드](../quickstart.md)와 `docker extension init <my-extension>`이 확장에 더 좋은 기반을 제공합니다.

## 확장 폴더 구조

`minimal-frontend` [샘플 폴더](https://github.com/docker/extensions-sdk/tree/main/samples)에서 HTML로 빌드한 UI 확장을 보여 주는 바로 사용할 수 있는 예제를 찾을 수 있습니다. 이 튜토리얼에서는 이 코드 예제를 살펴봅니다.

빈 디렉터리에서 시작할 수도 있지만, 아래 템플릿에서 시작해 필요에 맞게 변경하는 것을 적극 권장합니다.

```bash
.
├── Dockerfile # (1)
├── metadata.json # (2)
└── ui # (3)
    └── index.html
```

1. 확장을 빌드하고 Docker Desktop에서 실행하는 데 필요한 모든 것이 들어 있습니다.
2. 이름, 설명, 버전 등 확장에 대한 정보를 제공하는 파일입니다.
3. 모든 HTML, CSS, JS 파일이 들어 있는 소스 폴더입니다. 로고와 아이콘 같은 다른 정적 자산도 있을 수 있습니다. UI 빌드에 대한 자세한 내용과 가이드라인은 [디자인 및 UI 스타일 섹션](../design/design-guidelines.md)을 참고하세요.

## Dockerfile 만들기

Dockerfile에는 최소한 다음이 필요합니다.

- 확장, 아이콘, 스크린샷에 대한 추가 정보를 제공하는 [레이블](../extensions/labels.md).
- 소스 코드. 여기서는 `ui` 폴더 안에 있는 `index.html`입니다.
- `metadata.json` 파일.

```Dockerfile
# syntax=docker/dockerfile:1
FROM scratch

LABEL org.opencontainers.image.title="Minimal frontend" \
    org.opencontainers.image.description="A sample extension to show how easy it's to get started with Desktop Extensions." \
    org.opencontainers.image.vendor="Awesome Inc." \
    com.docker.desktop.extension.api.version="0.3.3" \
    com.docker.desktop.extension.icon="https://www.docker.com/wp-content/uploads/2022/03/Moby-logo.png"

COPY ui ./ui
COPY metadata.json .
```

## 메타데이터 파일 구성하기

이미지 파일 시스템의 루트에 `metadata.json` 파일이 필요합니다.

```json
{
  "ui": {
    "dashboard-tab": {
      "title": "Minimal frontend",
      "root": "/ui",
      "src": "index.html"
    }
  }
}
```

`metadata.json`에 대한 자세한 내용은 [메타데이터](../architecture/metadata.md)를 참고하세요.

## 확장을 빌드하고 설치하기

이제 확장을 구성했으므로 Docker Desktop이 확장을 설치하는 데 사용할 확장 이미지를 빌드해야 합니다.

```console
$ docker build --tag=awesome-inc/my-extension:latest .
```

그러면 `awesome-inc/my-extension:latest` 태그가 지정된 이미지가 빌드됩니다. `docker inspect awesome-inc/my-extension:latest`를 실행하면 이미지에 대한 자세한 내용을 볼 수 있습니다.

마지막으로 확장을 설치하면 Docker Desktop Dashboard에 나타나는 것을 볼 수 있습니다.

```console
$ docker extension install awesome-inc/my-extension:latest
```

## 확장 미리 보기

Docker Desktop에서 확장을 미리 보려면 설치가 완료된 후 Docker Desktop Dashboard를 닫았다가 다시 여세요.

왼쪽 메뉴에 확장 이름이 있는 새 탭이 표시됩니다.

## 다음 단계

- 더 [고급 프런트엔드](frontend-extension-tutorial.md) 확장을 빌드합니다.
- 확장을 [테스트하고 디버깅](../dev/test-debug.md)하는 방법을 알아봅니다.
- [확장의 CI를 설정](../dev/continuous-integration.md)하는 방법을 알아봅니다.
- 확장 [아키텍처](../architecture/index.md)를 자세히 알아봅니다.
