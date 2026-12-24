<!-- 원문: https://docs.docker.com/extensions/extensions-sdk/build/frontend-extension-tutorial/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 고급 프런트엔드 확장 만들기

확장을 만들기 시작하려면 먼저 확장의 소스 코드부터 확장에 필요한 전용 파일까지 여러 파일이 들어 있는 디렉터리가 필요합니다. 이 페이지에서는 더 고급 프런트엔드를 갖춘 확장을 설정하는 방법을 설명합니다.

시작하기 전에 최신 버전의 [Docker Desktop](https://docs.docker.com/desktop/release-notes/)이 설치되어 있는지 확인하세요.

## 확장 폴더 구조

새 확장을 만드는 가장 빠른 방법은 [빠른 시작](../quickstart.md)에서처럼 `docker extension init my-extension`을 실행하는 것입니다. 그러면 완전히 작동하는 확장이 들어 있는 새 디렉터리 `my-extension`이 만들어집니다.

!!! tip "Tip"

    `docker extension init`는 React 기반 확장을 생성합니다. 하지만 이를 자신의 확장을 위한 출발점으로 삼아 Vue, Angular, Svelte 등 다른 프런트엔드 프레임워크를 사용하거나, 순수 Javascript를 그대로 사용할 수도 있습니다.

빈 디렉터리나 `react-extension` [샘플 폴더](https://github.com/docker/extensions-sdk/tree/main/samples)에서 시작할 수도 있지만, `docker extension init` 명령으로 시작해 필요에 맞게 변경하는 것을 적극 권장합니다.

```bash
.
├── Dockerfile # (1)
├── ui # (2)
│   ├── public # (3)
│   │   └── index.html
│   ├── src # (4)
│   │   ├── App.tsx
│   │   ├── index.tsx
│   ├── package.json
│   └── package-lock.lock
│   ├── tsconfig.json
├── docker.svg # (5)
└── metadata.json # (6)
```

1. 확장을 빌드하고 Docker Desktop에서 실행하는 데 필요한 모든 것이 들어 있습니다.
2. 프런트엔드 앱 소스 코드가 들어 있는 최상위 폴더입니다.
3. 컴파일되거나 동적으로 생성되지 않는 자산이 여기에 저장됩니다. 로고나 robots.txt 파일 같은 정적 자산이 해당합니다.
4. src, 즉 소스 폴더에는 모든 React 컴포넌트, 외부 CSS 파일, 컴포넌트 파일로 가져오는 동적 자산이 들어 있습니다.
5. Docker Desktop Dashboard의 왼쪽 메뉴에 표시되는 아이콘입니다.
6. 이름, 설명, 버전 등 확장에 대한 정보를 제공하는 파일입니다.

## Dockerfile 조정하기

!!! note "Note"

    `docker extension init`를 사용하면 React 확장에 필요한 내용이 이미 들어 있는 `Dockerfile`이 만들어집니다.

확장을 만든 후에는 확장을 빌드하도록 `Dockerfile`을 구성하고, Marketplace에서 확장 카드를 채우는 데 사용되는 레이블을 구성해야 합니다. 다음은 React 확장용 `Dockerfile`의 예입니다.

=== "React"

    ```Dockerfile
    # syntax=docker/dockerfile:1
    FROM --platform=$BUILDPLATFORM node:18.9-alpine3.15 AS client-builder
    WORKDIR /ui
    # cache packages in layer
    COPY ui/package.json /ui/package.json
    COPY ui/package-lock.json /ui/package-lock.json
    RUN --mount=type=cache,target=/usr/src/app/.npm \
        npm set cache /usr/src/app/.npm && \
        npm ci
    # install
    COPY ui /ui
    RUN npm run build

    FROM alpine
    LABEL org.opencontainers.image.title="My extension" \
        org.opencontainers.image.description="Your Desktop Extension Description" \
        org.opencontainers.image.vendor="Awesome Inc." \
        com.docker.desktop.extension.api.version="0.3.3" \
        com.docker.desktop.extension.icon="https://www.docker.com/wp-content/uploads/2022/03/Moby-logo.png" \
        com.docker.extension.screenshots="" \
        com.docker.extension.detailed-description="" \
        com.docker.extension.publisher-url="" \
        com.docker.extension.additional-urls="" \
        com.docker.extension.changelog=""

    COPY metadata.json .
    COPY docker.svg .
    COPY --from=client-builder /ui/build ui

    ```

    > 참고
    >
    > 예제 Dockerfile에서 이미지 레이블 `com.docker.desktop.extension.icon`이 아이콘 URL로 설정된 것을 볼 수 있습니다. Extensions Marketplace는 확장을 설치하지 않은 상태에서도 이 아이콘을 표시합니다. Dockerfile에는 이미지 안에 아이콘 파일을 복사하는 `COPY docker.svg .`도 포함되어 있습니다. 이 두 번째 아이콘 파일은 확장이 설치된 후 Dashboard에 확장 UI를 표시하는 데 사용됩니다.

=== "Vue"

    !!! important "Important"

        아직 Vue용으로 작동하는 Dockerfile이 없습니다. Vue용 Dockerfile을 원한다면 [양식을 작성](https://docs.google.com/forms/d/e/1FAIpQLSdxJDGFJl5oJ06rG7uqtw1rsSBZpUhv_s9HHtw80cytkh2X-Q/viewform?usp=pp_url&entry.1333218187=Vue)해 알려 주세요.

=== "Angular"

    !!! important "Important"

        아직 Angular용으로 작동하는 Dockerfile이 없습니다. Angular용 Dockerfile을 원한다면 [양식을 작성](https://docs.google.com/forms/d/e/1FAIpQLSdxJDGFJl5oJ06rG7uqtw1rsSBZpUhv_s9HHtw80cytkh2X-Q/viewform?usp=pp_url&entry.1333218187=Angular)해 알려 주세요.

=== "Svelte"

    !!! important "Important"

        아직 Svelte용으로 작동하는 Dockerfile이 없습니다. Svelte용 Dockerfile을 원한다면 [양식을 작성](https://docs.google.com/forms/d/e/1FAIpQLSdxJDGFJl5oJ06rG7uqtw1rsSBZpUhv_s9HHtw80cytkh2X-Q/viewform?usp=pp_url&entry.1333218187=Svelte)해 알려 주세요.

## 메타데이터 파일 구성하기

Docker Desktop에 확장용 탭을 추가하려면 확장 디렉터리 루트의 `metadata.json` 파일에서 구성해야 합니다.

```json
{
  "icon": "docker.svg",
  "ui": {
    "dashboard-tab": {
      "title": "UI Extension",
      "root": "/ui",
      "src": "index.html"
    }
  }
}
```

`title` 속성은 Docker Desktop Dashboard의 왼쪽 메뉴에 표시되는 확장의 이름입니다.
`root` 속성은 확장의 컨테이너 파일 시스템에 있는 프런트엔드 애플리케이션의 경로이며, 시스템이 이를 호스트에 배포하는 데 사용합니다.
`src` 속성은 `root` 폴더 안에 있는 프런트엔드 애플리케이션의 HTML 진입점 경로입니다.

`metadata.json`의 `ui` 섹션에 대한 자세한 내용은 [메타데이터](../architecture/metadata.md#ui-section)를 참고하세요.

## 확장을 빌드하고 설치하기

이제 확장을 구성했으므로 Docker Desktop이 확장을 설치하는 데 사용할 확장 이미지를 빌드해야 합니다.

```bash
docker build --tag=awesome-inc/my-extension:latest .
```

그러면 `awesome-inc/my-extension:latest` 태그가 지정된 이미지가 빌드됩니다. `docker inspect
awesome-inc/my-extension:latest`를 실행하면 이미지에 대한 자세한 내용을 볼 수 있습니다.

마지막으로 확장을 설치하면 Docker Desktop Dashboard에 나타나는 것을 볼 수 있습니다.

```bash
docker extension install awesome-inc/my-extension:latest
```

## Extension API 클라이언트 사용하기

Extension API를 사용해 Docker Desktop으로 작업을 수행하려면 확장이 먼저 `@docker/extension-api-client` 라이브러리를 임포트해야 합니다. 라이브러리를 설치하려면 아래 명령을 실행하세요.

```bash
npm install @docker/extension-api-client
```

그런 다음 `createDockerDesktopClient` 함수를 호출해 확장 API를 호출할 클라이언트 객체를 만드세요.

```js
import { createDockerDesktopClient } from '@docker/extension-api-client';

const ddClient = createDockerDesktopClient();
```

Typescript를 사용할 때는 `@docker/extension-api-client-types`를 개발 의존성으로 설치할 수도 있습니다. 그러면 확장 API의 타입 정의와 IDE의 자동 완성을 사용할 수 있습니다.

```bash
npm install @docker/extension-api-client-types --save-dev
```

예를 들어 `docker.cli.exec` 함수를 사용하면 `docker ps --all` 명령으로 모든 컨테이너 목록을 가져와 결과를 표로 표시할 수 있습니다.

=== "React"

    `ui/src/App.tsx` 파일을 다음 코드로 바꾸세요.

    ```tsx

    // ui/src/App.tsx
    import React, { useEffect } from 'react';
    import {
      Paper,
      Stack,
      Table,
      TableBody,
      TableCell,
      TableContainer,
      TableHead,
      TableRow,
      Typography
    } from "@mui/material";
    import { createDockerDesktopClient } from "@docker/extension-api-client";

    //obtain docker desktop extension client
    const ddClient = createDockerDesktopClient();

    export function App() {
      const [containers, setContainers] = React.useState<any[]>([]);

      useEffect(() => {
        // List all containers
        ddClient.docker.cli.exec('ps', ['--all', '--format', '"{{json .}}"']).then((result) => {
          // result.parseJsonLines() parses the output of the command into an array of objects
          setContainers(result.parseJsonLines());
        });
      }, []);

      return (
        <Stack>
          <Typography data-testid="heading" variant="h3" role="title">
            Container list
          </Typography>
          <Typography
          data-testid="subheading"
          variant="body1"
          color="text.secondary"
          sx={{ mt: 2 }}
        >
          Simple list of containers using Docker Extensions SDK.
          </Typography>
          <TableContainer sx={{mt:2}}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Container id</TableCell>
                  <TableCell>Image</TableCell>
                  <TableCell>Command</TableCell>
                  <TableCell>Created</TableCell>
                  <TableCell>Status</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {containers.map((container) => (
                  <TableRow
                    key={container.ID}
                    sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
                  >
                    <TableCell>{container.ID}</TableCell>
                    <TableCell>{container.Image}</TableCell>
                    <TableCell>{container.Command}</TableCell>
                    <TableCell>{container.CreatedAt}</TableCell>
                    <TableCell>{container.Status}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Stack>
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

## 프런트엔드 코드에 적용되는 정책

확장 UI 코드는 별도의 electron 세션에서 렌더링되며, 초기화된 node.js 환경이 없고 electron API에 직접 접근할 수도 없습니다.

이는 전체 Docker Dashboard에 예기치 않은 부작용이 생길 가능성을 제한하기 위한 것입니다.

확장 UI 코드는 확장 프레임워크와 함께 제공되는 SDK API를 사용하는 경우를 제외하고는 시스템 변경이나 하위 프로세스 생성 같은 권한이 필요한 작업을 수행할 수 없습니다.
또한 확장 UI 코드는 확장 SDK API를 통해서만 Dashboard의 여러 위치로 이동하는 것과 같은 Docker Desktop과의 상호 작용을 수행할 수 있습니다.

확장의 UI 부분은 서로 격리되어 있으며, 확장 UI 코드는 확장마다 자체 세션에서 실행됩니다. 확장은 다른 확장의 세션 데이터에 접근할 수 없습니다.

`localStorage`는 브라우저의 웹 스토리지 메커니즘 중 하나입니다. 사용자는 이를 통해 데이터를 키-값 쌍으로 브라우저에 저장해 나중에 사용할 수 있습니다. `localStorage`는 브라우저(확장 창)가 닫혀도 데이터를 지우지 않습니다. 따라서 확장에서 나와 Docker Desktop의 다른 부분으로 이동할 때 데이터를 유지하는 데 적합합니다.

확장이 `localStorage`를 사용해 데이터를 저장하는 경우, Docker Desktop에서 실행 중인 다른 확장은 해당 확장의 로컬 스토리지에 접근할 수 없습니다. 확장의 로컬 스토리지는 Docker Desktop이 중지되거나 다시 시작된 후에도 유지됩니다. 확장을 업그레이드하면 로컬 스토리지가 유지되지만, 확장을 제거하면 로컬 스토리지도 완전히 제거됩니다.

## 확장을 다시 빌드하고 업데이트하기

확장의 코드를 수정했으므로 확장을 다시 빌드해야 합니다.

```console
$ docker build --tag=awesome-inc/my-extension:latest .
```

빌드한 후에는 업데이트해야 합니다.

```console
$ docker extension update awesome-inc/my-extension:latest
```

이제 Docker Desktop Dashboard의 컨테이너 탭에서 실행 중인 백엔드 서비스를 볼 수 있으며, 디버깅이 필요할 때 로그를 확인할 수 있습니다.

!!! tip "Tip"

    [핫 리로딩](../dev/test-debug.md#hot-reloading-whilst-developing-the-ui)을 켜면 변경할 때마다 확장을 다시 빌드할 필요가 없습니다.

## 다음 단계

- 확장에 [백엔드](backend-extension-tutorial.md)를 추가합니다.
- 확장을 [테스트하고 디버깅](../dev/test-debug.md)하는 방법을 알아봅니다.
- [확장의 CI를 설정](../dev/continuous-integration.md)하는 방법을 알아봅니다.
- 확장 [아키텍처](../architecture/index.md)를 자세히 알아봅니다.
- UI 빌드에 대한 자세한 내용과 가이드라인은 [디자인 및 UI 스타일 섹션](../design/design-guidelines.md)을 참고하세요.
- 확장에 사용자 인증을 설정하려면 [인증](../guides/oauth2-flow.md)을 참고하세요.
