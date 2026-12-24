<!-- 원문: https://docs.aiohttp.org/en/stable/utilities.html | aiohttp 3.14.5 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 유틸리티

클라이언트와 서버가 함께 쓰는 여러 가지 API입니다.

- [추상 기반 클래스](abc.md)
  - [추상 라우팅](abc.md#abstract-routing)
  - [추상 클래스 기반 뷰](abc.md#abstract-class-based-views)
  - [추상 쿠키 저장소](abc.md#abstract-cookie-jar)
  - [추상 접근 로거](abc.md#abstract-access-logger)
  - [추상 리졸버](abc.md#abstract-resolver)
- [멀티파트 다루기](multipart.md)
  - [멀티파트 응답 읽기](multipart.md#reading-multipart-responses)
  - [멀티파트 요청 보내기](multipart.md#sending-multipart-requests)
  - [멀티파트 해킹하기](multipart.md#hacking-multipart)
- [멀티파트 레퍼런스](multipart_reference.md)
  - [`MultipartResponseWrapper`](multipart_reference.md#aiohttp.MultipartResponseWrapper)
  - [`BodyPartReader`](multipart_reference.md#aiohttp.BodyPartReader)
  - [`MultipartReader`](multipart_reference.md#aiohttp.MultipartReader)
  - [`MultipartWriter`](multipart_reference.md#aiohttp.MultipartWriter)
- [스트리밍 API](streams.md)
  - [`StreamReader`](streams.md#aiohttp.StreamReader)
  - [읽기 어트리뷰트와 메서드](streams.md#reading-attributes-and-methods)
  - [비동기 이터레이션 지원](streams.md#asynchronous-iteration-support)
  - [헬퍼](streams.md#helpers)
- [공통 데이터 구조](structures.md)
  - [FrozenList](structures.md#frozenlist)
  - [ChainMapProxy](structures.md#chainmapproxy)
- [웹소켓 유틸리티](websocket_utilities.md)
  - [`WSCloseCode`](websocket_utilities.md#aiohttp.WSCloseCode)
  - [`WSMsgType`](websocket_utilities.md#aiohttp.WSMsgType)
  - [`WSMessage`](websocket_utilities.md#aiohttp.WSMessage)
