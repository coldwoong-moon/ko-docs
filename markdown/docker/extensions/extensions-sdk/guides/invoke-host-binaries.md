<!-- 원문: https://docs.docker.com/extensions/extensions-sdk/guides/invoke-host-binaries/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 호스트 바이너리 호출하기

경우에 따라 확장이 호스트의 명령을 호출해야 할 수 있습니다. 예를 들어 새 리소스를 만들기 위해 클라우드 제공업체의 CLI를 호출하거나, 확장이 제공하는 도구의 CLI를 호출하거나, 호스트에서 실행하려는 셸 스크립트를 호출하고 싶을 수 있습니다.

확장 SDK로 컨테이너에서 CLI를 실행하는 방법도 있습니다. 하지만 이 CLI는 호스트의 파일 시스템에 접근해야 하는데, 컨테이너에서 실행되면 이는 쉽지도 빠르지도 않습니다.

이 페이지에서는 확장의 일부로 제공되어 호스트에 배포되는 실행 파일(바이너리, 셸 스크립트)을 호스트에서 실행하는 방법을 설명합니다. 확장은 여러 플랫폼에서 실행될 수 있으므로, 지원하려는 모든 플랫폼용 실행 파일을 제공해야 합니다.

확장 [아키텍처](../architecture/index.md)를 자세히 알아보세요.

!!! note "Note"

    확장은 사용자 접근 권한으로 실행되며, 이 API는 확장 메타데이터의 [host 섹션](../architecture/metadata.md#host-section)에 나열된 바이너리로 제한되지 않습니다(일부 확장은 사용자 상호 작용 중에 소프트웨어를 설치하고, 확장 메타데이터에 나열되지 않았더라도 새로 설치된 바이너리를 호출할 수 있습니다).

이 예제에서 CLI는 매개변수와 함께 호출해야 하며 문자열을 반환하는 간단한 `Hello world` 스크립트입니다.

## 확장에 실행 파일 추가하기

=== "Mac and Linux"

    macOS와 Linux용 `bash` 스크립트를 `binaries/unix/hello.sh` 파일에 다음 내용으로 만드세요.

    ```bash
    #!/bin/sh
    echo "Hello, $1!"
    ```

=== "Windows"

    Windows용 `batch script`를 다른 파일 `binaries/windows/hello.cmd`에 다음 내용으로 만드세요.

    ```bash
    @echo off
    echo "Hello, %1!"
    ```

그런 다음 `Dockerfile`을 업데이트해 `binaries` 폴더를 확장의 컨테이너 파일 시스템에 복사하고 파일을 실행 가능하게 만드세요.

```dockerfile
# Copy the binaries into the right folder
COPY --chmod=0755 binaries/windows/hello.cmd /windows/hello.cmd
COPY --chmod=0755 binaries/unix/hello.sh /linux/hello.sh
COPY --chmod=0755 binaries/unix/hello.sh /darwin/hello.sh
```

## UI에서 실행 파일 호출하기

확장에서 Docker Desktop Client 객체를 사용해 `ddClient.extension.host.cli.exec()` 함수로 확장이 제공하는 [셸 스크립트를 호출](../dev/api/backend.md#invoke-an-extension-binary-on-the-host)하세요.
이 예제에서는 확장 뷰가 렌더링되는 즉시 바이너리가 결과로 문자열을 반환하며, 이 결과는 `result?.stdout`으로 얻습니다.

=== "React"

    ```typescript
    export function App() {
      const ddClient = createDockerDesktopClient();
      const [hello, setHello] = useState("");

      useEffect(() => {
        const run = async () => {
          let binary = "hello.sh";
          if (ddClient.host.platform === 'win32') {
            binary = "hello.cmd";
          }

          const result = await ddClient.extension.host?.cli.exec(binary, ["world"]);
          setHello(result?.stdout);

        };
        run();
      }, [ddClient]);

      return (
        <div>
          {hello}
        </div>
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

## 메타데이터 파일 구성하기

확장을 설치할 때 Docker Desktop이 호스트 바이너리를 호스트에 복사하도록 `metadata.json` 파일에 바이너리를 지정해야 합니다. 확장을 제거하면 복사된 바이너리도 함께 제거됩니다.

```json
{
  "vm": {
    ...
  },
  "ui": {
    ...
  },
  "host": {
    "binaries": [
      {
        "darwin": [
          {
            "path": "/darwin/hello.sh"
          }
        ],
        "linux": [
          {
            "path": "/linux/hello.sh"
          }
        ],
        "windows": [
          {
            "path": "/windows/hello.cmd"
          }
        ]
      }
    ]
  }
}
```

`path`는 컨테이너 안의 바이너리 경로를 참조해야 합니다.
