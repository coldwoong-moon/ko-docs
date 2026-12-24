<!-- 원문: https://docs.docker.com/sandboxes-api/http-api/get-started/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Sandboxes REST API 시작하기

REST API를 사용해 로컬 샌드박스를 만들고, 그 안에서 `echo`를 실행하고, 끝나면 샌드박스를 삭제합니다.

## 로컬에서 명령 실행하기

`sbx` v0.56.0 이상으로 [로컬 데몬을 설정](../connect.md#local)합니다.

=== "macOS 및 Linux"

    데몬의 소켓 경로를 가져옵니다.

    ```bash
    sbx daemon status --json
    ```

    `SANDBOX_SOCKET`을 응답의 `socket` 값으로 설정합니다.

    ```bash
    SANDBOX_SOCKET='<socket-path>'
    ```

    1. 샌드박스를 만듭니다. `SANDBOX_ID`를 응답 본문의 `id`로 설정합니다. API가 `202`를 반환하면 샌드박스가 준비될 때까지 기다립니다. `Location` 헤더에 있는 URL에서 상태가 `succeeded`가 될 때까지 [작업을 폴링](https://docs.docker.com/reference/api/sandboxes/latest/operations/getOperation/)합니다.

        ```bash
        curl -sSi --unix-socket "$SANDBOX_SOCKET" \
          -H 'Content-Type: application/json' -d '{}' http://localhost/v0/sandboxes
        ```

    2. 만든 샌드박스에서 `echo`를 실행합니다. 응답에서 `exit_code`가 `0`인지 확인합니다. `stdout` 필드에는 `hello world`와 줄바꿈이 Base64로 인코딩되어 있습니다.

        ```bash
        curl -sSi --unix-socket "$SANDBOX_SOCKET" \
          -H 'Content-Type: application/json' -d '{"cmd":["echo","hello world"]}' \
          "http://localhost/v0/sandboxes/$SANDBOX_ID/exec"
        ```

    3. 샌드박스를 삭제합니다. `202`를 받으면 새 `Location` 헤더에 있는 [작업이 끝나기를 기다립니다](https://docs.docker.com/reference/api/sandboxes/latest/operations/getOperation/).

        ```bash
        curl -sSi --unix-socket "$SANDBOX_SOCKET" \
          -X DELETE "http://localhost/v0/sandboxes/$SANDBOX_ID?force=true"
        ```

=== "Windows"

    Windows에서 로컬 데몬은 명명된 파이프에서 수신 대기합니다. [PowerShell 7.4 이상](https://learn.microsoft.com/powershell/scripting/install/install-powershell)을 열고 파이프로 HTTP 요청을 보내는 다음 도우미를 정의합니다.

    ```powershell
    $socket = (sbx daemon status --json | ConvertFrom-Json).socket
    $pipeName = ($socket -split '[/\\]')[-1]

    Add-Type -TypeDefinition @'
    using System.IO.Pipes;
    using System.Net.Http;
    using System.Security.Principal;

    public static class SandboxPipeHttp {
        public static HttpClient Create(string name) {
            var handler = new SocketsHttpHandler { UseProxy = false, AllowAutoRedirect = false };
            handler.ConnectCallback = async (_, token) => {
                var pipe = new NamedPipeClientStream(".", name, PipeDirection.InOut,
                    PipeOptions.Asynchronous, TokenImpersonationLevel.Identification);
                try {
                    await pipe.ConnectAsync(5000, token);
                    return pipe;
                } catch {
                    pipe.Dispose();
                    throw;
                }
            };
            return new HttpClient(handler) { BaseAddress = new System.Uri("http://localhost") };
        }
    }
    '@

    $sandboxHttp = [SandboxPipeHttp]::Create($pipeName)

    function Invoke-Sandbox([string]$Method, [uri]$Path, [string]$Body) {
        $request = [Net.Http.HttpRequestMessage]::new($Method, $Path)
        if ($Body) {
            $request.Content = [Net.Http.StringContent]::new($Body, [Text.Encoding]::UTF8, 'application/json')
        }
        try {
            $response = $sandboxHttp.SendAsync($request).GetAwaiter().GetResult()
            try {
                [pscustomobject]@{
                    StatusCode = [int]$response.StatusCode
                    Location = $response.Headers.Location
                    Body = $response.Content.ReadAsStringAsync().GetAwaiter().GetResult()
                }
            } finally {
                $response.Dispose()
            }
        } finally {
            $request.Dispose()
        }
    }
    ```

    1. 샌드박스를 만들고 ID를 저장합니다. 상태 코드가 `202`이면 응답 본문의 상태가 `succeeded`로 표시될 때까지 `Invoke-Sandbox GET $created.Location`으로 [작업을 폴링](https://docs.docker.com/reference/api/sandboxes/latest/operations/getOperation/)합니다.

        ```powershell
        $created = Invoke-Sandbox POST /v0/sandboxes '{}'
        $created
        $sandboxId = ($created.Body | ConvertFrom-Json).id
        ```

    2. 샌드박스에서 `echo`를 실행합니다. 응답에서 `exit_code`가 `0`인지 확인합니다. `stdout` 필드에는 `hello world`와 줄바꿈이 Base64로 인코딩되어 있습니다.

        ```powershell
        $result = Invoke-Sandbox POST "/v0/sandboxes/$sandboxId/exec" '{"cmd":["echo","hello world"]}'
        $result.Body
        ```

    3. 샌드박스를 삭제합니다. 상태 코드가 `202`이면 성공할 때까지 `Invoke-Sandbox GET $deleted.Location`으로 [작업을 폴링](https://docs.docker.com/reference/api/sandboxes/latest/operations/getOperation/)합니다.

        ```powershell
        $deleted = Invoke-Sandbox DELETE "/v0/sandboxes/${sandboxId}?force=true"
        $deleted
        ```

## Cloud에 연결하기

같은 경로와 요청 본문을 `https://public-api.docker.com`으로 보냅니다. 호스트에서 [bearer 토큰을 발급](../authentication.md#http-api)받아 각 요청에 `Authorization: Bearer $DOCKER_API_TOKEN`을 포함하세요.

샌드박스 안에서는 [호스트의 Docker 로그인을 사용](../authentication.md#access-the-cloud-api-from-a-sandbox)하고 샌드박스 프록시가 헤더를 대신 추가하게 할 수 있습니다.

지원되는 작업, 요청 필드, 응답은 [HTTP API 레퍼런스](https://docs.docker.com/reference/api/sandboxes/latest/)에 나열되어 있습니다.
