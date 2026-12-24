<!-- 원문: https://modelcontextprotocol.io/seps/1699-support-sse-polling-via-server-side-disconnect | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# SEP-1699: 서버 측 연결 해제를 통한 SSE 폴링 지원

서버 측 연결 해제를 통한 SSE 폴링 지원

Final

Standards Track

!!! note "Note"

    이 SEP는 Final 상태에 도달했으며, 승인된 설계의 역사적 기록으로 보존됩니다. 확정 이후 프로토콜에 이루어진 변경은 여기에 반영되지 않습니다. 권위 있는 요구 사항은 [현재 명세](../specification/2026-07-28/index.md)와 그 변경 로그를 참고하세요.

| 항목 | 값 |
| --- | --- |
| **SEP** | 1699 |
| **제목** | 서버 측 연결 해제를 통한 SSE 폴링 지원 |
| **상태** | Final |
| **유형** | Standards Track |
| **작성일** | 2025-10-22 |
| **작성자** | Jonathan Hefner ([@jonathanhefner](https://github.com/jonathanhefner)) |
| **후원자** | 없음 |
| **PR** | [#1699](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/1699) |

---

## 초록

이 SEP는 오래 실행되는 연결과 재개 가능성에 관한 문제를 완화하기 위해 Streamable HTTP 트랜스포트의 변경을 제안합니다.

## 동기

Streamable HTTP 트랜스포트 명세는 서버가 결과를 계산하는 동안 연결을 닫는 것을 [허용하지 않습니다](https://github.com/modelcontextprotocol/modelcontextprotocol/blob/04c6e1f0ea6544c7df307fb2d7c637efe34f58d3/docs/specification/draft/basic/transports.mdx?plain=1#L109-L111). 다시 말해 클라이언트 측에서 연결을 해제하지 않는 한, 서버는 오래 실행될 수 있는 연결을 유지해야 합니다.

## 명세

서버가 SSE 스트림을 시작할 때는, 클라이언트가 해당 이벤트 ID를 `Last-Event-ID`로 사용해 다시 연결할 준비를 하도록 반드시 [`id`](https://html.spec.whatwg.org/multipage/server-sent-events.html#:~:text=field%20name%20is%20%22id%22)와 빈 [`data`](https://html.spec.whatwg.org/multipage/server-sent-events.html#:~:text=field%20name%20is%20%22data%22) 문자열로 구성된 SSE 이벤트를 즉시 보내야 합니다(MUST).

SSE 표준은 [`data`를 빈 문자열로 설정하는 것을](https://html.spec.whatwg.org/multipage/server-sent-events.html#:~:text=data%20buffer%20is%20an%20empty%20string) 명시적으로 허용하며, 클라이언트 측의 적절한 처리는 `Last-Event-ID`를 위해 `id`를 기록하되 그 밖에는 이벤트를 무시하는 것(즉 이벤트 핸들러 콜백을 호출하지 않는 것)이라고 설명합니다.

서버는 클라이언트에 이벤트 ID를 보낸 뒤에는 언제든지 임의로 연결을 해제할 수 있습니다(MAY). 구체적으로 [MCP 명세의 이 부분](https://github.com/modelcontextprotocol/modelcontextprotocol/blob/04c6e1f0ea6544c7df307fb2d7c637efe34f58d3/docs/specification/draft/basic/transports.mdx?plain=1#L109-L111)을 다음에서

> 서버는 받은 JSON-RPC *요청*에 대한 JSON-RPC *응답*을 보내기 전에 SSE 스트림을 닫지 않아야 합니다(**SHOULD NOT**)

다음으로 변경합니다.

> 서버는 이벤트 ID가 있는 SSE 이벤트를 클라이언트에 보냈다면 JSON-RPC *응답*을 보내기 전에 연결을 닫을 수 있습니다(**MAY**)

서버가 연결을 해제하면 클라이언트는 이를 네트워크 장애와 똑같이 해석하고 다시 연결을 시도합니다. 클라이언트가 지나치게 자주 다시 연결하거나 폴링하지 않도록, 서버는 클라이언트가 다시 연결하기 전에 기다려야 하는 시간을 나타내는 [`retry`](https://html.spec.whatwg.org/multipage/server-sent-events.html#:~:text=field%20name%20is%20%22retry%22) 필드가 있는 SSE 이벤트를 보내야 합니다(SHOULD). 클라이언트는 반드시 `retry` 필드를 지켜야 합니다(MUST).

## 근거

서버는 임의로 연결을 해제해 오래 실행되는 연결을 피할 수 있습니다. `retry` 필드를 보내면 클라이언트가 부적절한 재연결 시도로 서버에 과부하를 주는 것을 막을 수 있습니다.

## 하위 호환성

- **새 클라이언트 + 기존 서버**: 변경 사항이 없습니다. 하위 호환성 문제가 없습니다.
- **기존 클라이언트 + 새 서버**: 클라이언트는 임의의 연결 해제를 네트워크 장애와 똑같이 해석해야 합니다. `retry` 필드는 SSE 표준의 일부입니다. 클라이언트가 이미 올바른 SSE 재개 로직을 구현했다면 하위 호환성 문제가 없습니다.

## 추가 정보

이 SEP는 [SEP-1335](https://github.com/modelcontextprotocol/modelcontextprotocol/issues/1335)를 (일부) 대체합니다.
