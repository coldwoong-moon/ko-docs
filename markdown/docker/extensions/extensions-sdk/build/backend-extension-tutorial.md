<!-- 원문: https://docs.docker.com/extensions/extensions-sdk/build/backend-extension-tutorial/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 확장에 백엔드 추가하기

확장은 프런트엔드가 상호 작용할 수 있는 백엔드 부분을 함께 제공할 수 있습니다. 이 페이지에서는 백엔드를 추가하는 이유와 방법을 설명합니다.

시작하기 전에 최신 버전의 [Docker Desktop](https://www.docker.com/products/docker-desktop/)이 설치되어 있는지 확인하세요.

> 팁
>
> [빠른 시작 가이드](../quickstart.md)와 `docker extension init <my-extension>`을 확인하세요. 더 최신 상태이고 설치된 Docker Desktop과 관련이 있으므로 확장에 더 좋은 기반을 제공합니다.

## 백엔드를 추가하는 이유

Docker Extensions SDK 덕분에 대부분의 경우 Docker CLI로 필요한 작업을 [프런트엔드](frontend-extension-tutorial.md#use-the-extension-apis-client)에서 직접 수행할 수 있습니다.

그렇지만 확장에 백엔드를 추가해야 하는 경우도 있습니다. 지금까지 확장 제작자는 다음과 같은 용도로 백엔드를 사용했습니다.

- 로컬 데이터베이스에 데이터를 저장하고 REST API로 다시 제공합니다.
- 확장 상태를 저장합니다. 예를 들어 버튼이 오래 실행되는 프로세스를 시작한 경우, 확장 사용자 인터페이스에서 나갔다가 돌아와도 프런트엔드가 중단한 지점부터 이어 갈 수 있습니다.

확장 백엔드에 대한 자세한 내용은 [아키텍처](../architecture/index.md#the-backend)를 참고하세요.

## 확장에 백엔드 추가하기

`docker extension init` 명령으로 확장을 만들었다면 백엔드가 이미 설정되어 있습니다. 그렇지 않다면 먼저 코드를 담을 `vm` 디렉터리를 만들고, 이를 컨테이너화하도록 Dockerfile을 업데이트해야 합니다.

백엔드가 있는 확장의 폴더 구조는 다음과 같습니다.

```bash
.
├── Dockerfile # (1)
├── Makefile
├── metadata.json
├── ui
    └── index.html
└── vm # (2)
    ├── go.mod
    └── main.go
```

1. 백엔드를 빌드하고 확장의 컨테이너 파일 시스템에 복사하는 데 필요한 모든 것이 들어 있습니다.
2. 확장의 백엔드 코드가 들어 있는 소스 폴더입니다.

빈 디렉터리나 `vm-ui extension` [샘플](https://github.com/docker/extensions-sdk/tree/main/samples)에서 시작할 수도 있지만, `docker extension init` 명령으로 시작해 필요에 맞게 변경하는 것을 적극 권장합니다.

!!! tip "Tip"

    `docker extension init`는 Go 백엔드를 생성합니다. 하지만 이를 자신의 확장을 위한 출발점으로 삼아 Node.js, Python, Java, .Net 또는 다른 어떤 언어와 프레임워크든 사용할 수 있습니다.

이 튜토리얼에서 백엔드 서비스는 "Hello"라는 JSON 페이로드를 반환하는 라우트 하나만 노출합니다.

```json
{ "Message": "Hello" }
```

!!! important "Important"

    프런트엔드와 백엔드는 HTTP 대신 소켓으로, Windows에서는 명명된 파이프로 통신하는 것을 권장합니다. 이렇게 하면 호스트에서 실행 중인 다른 애플리케이션이나 컨테이너와의 포트 충돌을 막을 수 있습니다. 또한 일부 Docker Desktop 사용자는 머신에서 포트를 열 수 없는 제한된 환경에서 실행합니다. 백엔드의 언어와 프레임워크를 선택할 때는 소켓 연결을 지원하는지 확인하세요.

=== "Go"

    ```go
    package main

    import (
    	"flag"
    	"log"
    	"net"
    	"net/http"
    	"os"

    	"github.com/labstack/echo"
    	"github.com/sirupsen/logrus"
    )

    func main() {
    	var socketPath string
    	flag.StringVar(&socketPath, "socket", "/run/guest/volumes-service.sock", "Unix domain socket to listen on")
    	flag.Parse()

    	os.RemoveAll(socketPath)

    	logrus.New().Infof("Starting listening on %s\n", socketPath)
    	router := echo.New()
    	router.HideBanner = true

    	startURL := ""

    	ln, err := listen(socketPath)
    	if err != nil {
    		log.Fatal(err)
    	}
    	router.Listener = ln

    	router.GET("/hello", hello)

    	log.Fatal(router.Start(startURL))
    }

    func listen(path string) (net.Listener, error) {
    	return net.Listen("unix", path)
    }

    func hello(ctx echo.Context) error {
    	return ctx.JSON(http.StatusOK, HTTPMessageBody{Message: "hello world"})
    }

    type HTTPMessageBody struct {
    	Message string
    }
    ```

=== "Node"

    !!! important "Important"

        아직 Node용으로 작동하는 예제가 없습니다. Node용 샘플을 원한다면 [양식을 작성](https://docs.google.com/forms/d/e/1FAIpQLSdxJDGFJl5oJ06rG7uqtw1rsSBZpUhv_s9HHtw80cytkh2X-Q/viewform?usp=pp_url&entry.25798127=Node)해 알려 주세요.

=== "Python"

    !!! important "Important"

        아직 Python용으로 작동하는 예제가 없습니다. Python용 샘플을 원한다면 [양식을 작성](https://docs.google.com/forms/d/e/1FAIpQLSdxJDGFJl5oJ06rG7uqtw1rsSBZpUhv_s9HHtw80cytkh2X-Q/viewform?usp=pp_url&entry.25798127=Python)해 알려 주세요.

=== "Java"

    !!! important "Important"

        아직 Java용으로 작동하는 예제가 없습니다. Java용 샘플을 원한다면 [양식을 작성](https://docs.google.com/forms/d/e/1FAIpQLSdxJDGFJl5oJ06rG7uqtw1rsSBZpUhv_s9HHtw80cytkh2X-Q/viewform?usp=pp_url&entry.25798127=Java)해 알려 주세요.

=== ".NET"

    !!! important "Important"

        .NET용으로 작동하는 예제가 없습니다. .NET용 샘플을 원한다면 [양식을 작성](https://docs.google.com/forms/d/e/1FAIpQLSdxJDGFJl5oJ06rG7uqtw1rsSBZpUhv_s9HHtw80cytkh2X-Q/viewform?usp=pp_url&entry.25798127=.Net)해 알려 주세요.

## Dockerfile 조정하기

!!! note "Note"

    `docker extension init`를 사용하면 Go 백엔드에 필요한 내용이 이미 들어 있는 `Dockerfile`이 만들어집니다.

=== "Go"

    확장을 설치할 때 Go 백엔드를 배포하려면 먼저 `Dockerfile`이 다음을 수행하도록 구성해야 합니다.

    - 백엔드 애플리케이션을 빌드합니다.
    - 바이너리를 확장의 컨테이너 파일 시스템에 복사합니다.
    - 컨테이너가 시작되면 바이너리를 시작해 확장 소켓에서 수신 대기합니다.

    !!! tip "Tip"

        버전 관리를 쉽게 하려면 같은 이미지를 재사용해 프런트엔드를 빌드하고, 백엔드 서비스를 빌드하고, 확장을 패키징할 수 있습니다.

    ```dockerfile
    # syntax=docker/dockerfile:1
    FROM node:17.7-alpine3.14 AS client-builder
    # ... build frontend application

    # Build the Go backend
    FROM golang:1.17-alpine AS builder
    ENV CGO_ENABLED=0
    WORKDIR /backend
    RUN --mount=type=cache,target=/go/pkg/mod \
        --mount=type=cache,target=/root/.cache/go-build \
        --mount=type=bind,source=vm/.,target=. \
        go build -trimpath -ldflags="-s -w" -o bin/service

    FROM alpine:3.15
    # ... add labels and copy the frontend application

    COPY --from=builder /backend/bin/service /
    CMD /service -socket /run/guest-services/extension-allthethings-extension.sock
    ```

=== "Node"

    !!! important "Important"

        아직 Node용으로 작동하는 Dockerfile이 없습니다. Node용 Dockerfile을 원한다면 [양식을 작성](https://docs.google.com/forms/d/e/1FAIpQLSdxJDGFJl5oJ06rG7uqtw1rsSBZpUhv_s9HHtw80cytkh2X-Q/viewform?usp=pp_url&entry.25798127=Node)해 알려 주세요.

=== "Python"

    !!! important "Important"

        아직 Python용으로 작동하는 Dockerfile이 없습니다. Python용 Dockerfile을 원한다면 [양식을 작성](https://docs.google.com/forms/d/e/1FAIpQLSdxJDGFJl5oJ06rG7uqtw1rsSBZpUhv_s9HHtw80cytkh2X-Q/viewform?usp=pp_url&entry.25798127=Python)해 알려 주세요.

=== "Java"

    !!! important "Important"

        아직 Java용으로 작동하는 Dockerfile이 없습니다. Java용 Dockerfile을 원한다면 [양식을 작성](https://docs.google.com/forms/d/e/1FAIpQLSdxJDGFJl5oJ06rG7uqtw1rsSBZpUhv_s9HHtw80cytkh2X-Q/viewform?usp=pp_url&entry.25798127=Java)해 알려 주세요.

=== ".NET"

    !!! important "Important"

        .Net용으로 작동하는 Dockerfile이 없습니다. .Net용 Dockerfile을 원한다면 [양식을 작성](https://docs.google.com/forms/d/e/1FAIpQLSdxJDGFJl5oJ06rG7uqtw1rsSBZpUhv_s9HHtw80cytkh2X-Q/viewform?usp=pp_url&entry.25798127=.Net)해 알려 주세요.

## 메타데이터 파일 구성하기

Docker Desktop의 VM 안에서 확장의 백엔드 서비스를 시작하려면 `metadata.json` 파일의 `vm` 섹션에 이미지 이름을 구성해야 합니다.

```json
{
  "vm": {
    "image": "${DESKTOP_PLUGIN_IMAGE}"
  },
  "icon": "docker.svg",
  "ui": {
    ...
  }
}
```

`metadata.json`의 `vm` 섹션에 대한 자세한 내용은 [메타데이터](../architecture/metadata.md)를 참고하세요.

!!! warning "Warning"

    `metadata.json` 파일의 `${DESKTOP_PLUGIN_IMAGE}` 자리표시자를 바꾸지 마세요. 이 자리표시자는 확장을 설치할 때 올바른 이미지 이름으로 자동으로 바뀝니다.

## 프런트엔드에서 확장 백엔드 호출하기

[고급 프런트엔드 확장 예제](frontend-extension-tutorial.md)를 사용해 확장 백엔드를 호출할 수 있습니다.

Docker Desktop Client 객체를 사용한 다음, 응답 본문을 반환하는 `ddClient.
extension.vm.service.get`으로 백엔드 서비스의 `/hello` 라우트를 호출하세요.

=== "React"

    `ui/src/App.tsx` 파일을 다음 코드로 바꾸세요.

    ```tsx

    // ui/src/App.tsx
    import React, { useEffect, useState } from 'react';
    import { createDockerDesktopClient } from "@docker/extension-api-client";

    //obtain docker desktop extension client
    const ddClient = createDockerDesktopClient();

    export function App() {
      const [hello, setHello] = useState<string>();

      useEffect(() => {
        const getHello = async () => {
          const result = await ddClient.extension.vm?.service?.get('/hello');
          setHello(JSON.stringify(result));
        }
        getHello()
      }, []);

      return (
        <Typography>{hello}</Typography>
      );
    }

    ```

=== "Vue"

    !!! important "Important"

        아직 Vue용 예제가 없습니다. Vue 샘플을 원한다면 [양식을 작성](https://docs.google.com/forms/d/e/1FAIpQLSdxJDGFJl5oJ06rG7uqtw1rsSBZpUhv_s9HHtw80cytkh2X-Q/viewform?usp=pp_url&entry.1333218187=Vue)해 알려 주세요.

=== "Angular"

    !!! important "Important"

        아직 Angular용 예제가 없습니다. Angular 샘플을 원한다면 [양식을 작성](https://docs.google.com/forms/d/e/1FAIpQLSdxJDGFJl5oJ06rG7uqtw1rsSBZpUhv_s9HHtw80cytkh2X-Q/viewform?usp=pp_url&entry.1333218187=Angular)해 알려 주세요.

=== "Svelte"

    !!! important "Important"

        아직 Svelte용 예제가 없습니다. Svelte 샘플을 원한다면 [양식을 작성](https://docs.google.com/forms/d/e/1FAIpQLSdxJDGFJl5oJ06rG7uqtw1rsSBZpUhv_s9HHtw80cytkh2X-Q/viewform?usp=pp_url&entry.1333218187=Svelte)해 알려 주세요.

## 확장을 다시 빌드하고 업데이트하기

확장의 구성을 수정하고 Dockerfile에 스테이지를 추가했으므로 확장을 다시 빌드해야 합니다.

```bash
docker build --tag=awesome-inc/my-extension:latest .
```

빌드한 후에는 확장을 업데이트해야 합니다. 아직 설치하지 않았다면 설치하세요.

```bash
docker extension update awesome-inc/my-extension:latest
```

이제 Docker Desktop Dashboard의 **Containers** 보기에서 실행 중인 백엔드 서비스를 볼 수 있으며, 디버깅이 필요할 때 로그를 확인할 수 있습니다.

!!! tip "Tip"

    실행 중인 백엔드 컨테이너를 보려면 **Settings**에서 **Show system containers** 옵션을 켜야 할 수도 있습니다.
    자세한 내용은 [확장 컨테이너 표시하기](../dev/test-debug.md#show-the-extension-containers)를 참고하세요.

Docker Desktop Dashboard를 열고 **Containers** 탭을 선택하세요. 백엔드 서비스 호출의 응답이 표시됩니다.

## 다음 단계

- [확장을 공유하고 게시](../extensions/index.md)하는 방법을 알아봅니다.
- 확장 [아키텍처](../architecture/index.md)를 자세히 알아봅니다.
