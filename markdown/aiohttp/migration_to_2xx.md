<!-- 원문: https://docs.aiohttp.org/en/stable/migration_to_2xx.html | aiohttp 3.14.5 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 2.x로 이전하기

## 클라이언트

### 청크 처리

aiohttp는 사용자 지정 청크 크기를 지원하지 않습니다. 데이터 스트림을 어떻게 청크로 나눌지는 개발자가 결정합니다. 청크 처리를 활성화하면 aiohttp는 제공된 청크를 “Transfer-encoding: chunked” 형식으로 인코딩합니다.

aiohttp는 *transfer-encoding* 헤더가 제공되더라도 청크 인코딩을 자동으로 활성화하지 않으며, *chunked*를 명시적으로 설정해야 합니다. *chunked*를 설정하면 *Transfer-encoding*과 *content-length* 헤더는 허용되지 않습니다.

### 압축

압축은 *compress* 매개변수로 명시적으로 활성화해야 합니다. 압축을 활성화하면 *content-encoding* 헤더를 추가할 수 없습니다. 압축은 *chunked* 전송 인코딩도 활성화합니다. 압축은 *Content-Length* 헤더와 함께 사용할 수 없습니다.

### 클라이언트 커넥터

1. 기본적으로 커넥터 객체는 동시 연결의 총수를 관리합니다. 1.x 버전에서 이 제한은 호스트별 규칙이었습니다. 2.x에서 limit 매개변수는 커넥터가 열 수 있는 동시 연결 수를 정의하고, 새로운 limit_per_host 매개변수가 호스트별 제한을 정의합니다. 기본적으로 호스트별 제한은 없습니다.
2. BaseConnector.close는 1.x 버전에서 코루틴이었던 것과 달리 이제 일반 함수입니다
3. BaseConnector.conn_timeout은 ClientSession으로 옮겨졌습니다

### ClientResponse.release

내부 구현이 크게 재설계되었습니다. 응답 객체에 release를 호출할 필요가 없습니다. 클라이언트가 페이로드를 완전히 받으면 하부 연결은 자동으로 풀에 반환됩니다. 페이로드를 다 읽지 않으면 연결이 닫힙니다

### 클라이언트 예외

예외 계층이 크게 바뀌었습니다. 이제 aiohttp는 연결 처리와 서버 응답의 잘못된 동작을 다루는 예외만 정의합니다. 개발자의 실수에 대해서는 ValueError나 TypeError 같은 Python 표준 예외를 사용합니다.

응답 콘텐츠를 읽을 때 ClientPayloadError 예외가 발생할 수 있습니다. 이 예외는 페이로드 인코딩에 특정한 오류를 나타냅니다. 예를 들어 잘못된 압축 데이터, 형식이 잘못된 청크 인코딩, content-length 헤더를 충족하지 못하는 데이터가 여기에 해당합니다.

모든 예외가 aiohttp.errors 모듈에서 최상위 aiohttp 모듈로 옮겨졌습니다.

새로운 예외 계층:

- ClientError - 모든 클라이언트 예외의 기반 클래스

  - ClientResponseError - 서버에서 응답을 받은 뒤 일어날 수 있는 예외

    - WSServerHandshakeError - 웹소켓 서버 응답 오류

      - ClientHttpProxyError - 프록시 응답
  - ClientConnectionError - 저수준 연결 문제와 관련된 예외

    - ClientOSError - OSError 예외에서 비롯된 연결 오류의 부분 집합

      - ClientConnectorError - 커넥터 관련 예외

        - ClientProxyConnectionError - 프록시 연결 초기화 오류

          - ServerConnectionError - 서버 연결 관련 오류
        - ServerDisconnectedError - 서버 연결 끊김
        - ServerTimeoutError - 서버 작업 타임아웃(읽기 타임아웃 등)
        - ServerFingerprintMismatch - 서버 지문 불일치
  - ClientPayloadError - 이 예외는 응답 페이로드를 읽는 동안 다음 오류 중 하나가 일어났을 때만 발생할 수 있습니다: 잘못된 압축, 형식이 잘못된 청크 인코딩, content-length 헤더를 충족하지 못하는 데이터.

### 클라이언트 페이로드(form-data)

form-data/페이로드 처리를 통합하기 위해 새로운 Payload 시스템이 도입되었습니다. 기존 타입의 맞춤 처리를 담당하고 사용자 정의 타입을 위한 구현을 제공합니다.

1. FormData.__call__은 더 이상 encoding 인자를 받지 않으며, 반환 값이 이터레이터나 바이트에서 Payload 인스턴스로 바뀌었습니다. aiohttp는 str, byte, io.IOBase, StreamReader, DataQueue 같은 표준 타입을 위한 페이로드 어댑터를 제공합니다.
2. 제너레이터는 더 이상 데이터 제공자로 지원되지 않으며, 대신 streamer를 사용할 수 있습니다. 예를 들어 파일에서 데이터를 업로드하려면:

   ```python
   @aiohttp.streamer
   def file_sender(writer, file_name=None):
         with open(file_name, 'rb') as f:
             chunk = f.read(2**16)
             while chunk:
                 yield from writer.write(chunk)
                 chunk = f.read(2**16)

   # Then you can use `file_sender` like this:

   async with session.post('http://httpbin.org/post',
                           data=file_sender(file_name='huge_file')) as resp:
          print(await resp.text())
   ```

### 기타

1. ClientSession.request()에서 encoding 매개변수의 사용이 중단되었습니다. 페이로드 인코딩은 페이로드 수준에서 제어합니다. 페이로드 인스턴스마다 인코딩을 지정할 수 있습니다.
2. ClientSession.request()에서 version 매개변수가 제거되었습니다. 클라이언트 버전은 ClientSession 생성자에서 지정할 수 있습니다.
3. aiohttp.MsgType이 제거되었습니다. 대신 aiohttp.WSMsgType을 사용하세요.
4. ClientResponse.url은 yarl.URL 클래스의 인스턴스입니다(url_obj는 사용이 중단되었습니다)
5. ClientResponse.raise_for_status()는 [`aiohttp.ClientResponseError`](client_reference.md#aiohttp.ClientResponseError "aiohttp.ClientResponseError") 예외를 발생시킵니다
6. ClientResponse.json()은 응답의 콘텐츠 유형을 엄격하게 검사합니다. 콘텐츠 유형이 일치하지 않으면 [`aiohttp.ClientResponseError`](client_reference.md#aiohttp.ClientResponseError "aiohttp.ClientResponseError") 예외를 발생시킵니다. 콘텐츠 유형 검사를 비활성화하려면 content_type 매개변수로 `None`을 전달하면 됩니다.

## 서버

### ServerHttpProtocol과 저수준 세부 사항

더 나은 성능을 제공하고 HTTP 파이프라이닝을 지원하기 위해 내부 구현이 크게 재설계되었습니다. ServerHttpProtocol은 제거되고 그 구현은 RequestHandler에 병합되었으며, 많은 저수준 api가 제거되었습니다.

### 애플리케이션

1. 생성자 매개변수 loop의 사용이 중단되었습니다. 루프는 애플리케이션 러너, 즉 run_app 함수나 gunicorn 워커가 설정합니다.
2. Application.router.add_subapp이 제거되었습니다. 대신 Application.add_subapp을 사용하세요
3. Application.finished가 제거되었습니다. 대신 Application.cleanup을 사용하세요

### WebRequest와 WebResponse

1. GET과 POST 어트리뷰트는 더 이상 존재하지 않습니다. GET 대신 query 어트리뷰트를 사용하세요
2. WebResponse.chunked는 사용자 지정 청크 크기를 지원하지 않습니다. 실제 청크 처리는 개발자의 책임입니다.
3. 페이로드를 본문으로 지원합니다. 따라서 클라이언트 응답의 content 객체를 WebResponse의 body 매개변수로 사용할 수 있습니다
4. FileSender api가 제거되고 더 일반적인 FileResponse 클래스로 대체되었습니다:

   ```python
   async def handle(request):
       return web.FileResponse('path-to-file.txt')
   ```
5. WebSocketResponse.protocol의 이름이 WebSocketResponse.ws_protocol로 바뀌었습니다. WebSocketResponse.protocol은 RequestHandler 클래스의 인스턴스입니다.

### RequestPayloadError

요청의 페이로드를 읽을 때 RequestPayloadError 예외가 발생할 수 있습니다. 동작은 ClientPayloadError와 비슷합니다.

### WSGI

*WSGI* 지원이 gunicorn wsgi 지원과 함께 제거되었습니다. web.Application을 위한 기본 및 uvloop gunicorn 워커는 여전히 제공합니다
