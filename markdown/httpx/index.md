<!-- 원문: https://www.python-httpx.org/ | HTTPX 0.29.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

<p align="center" style="margin: 0 0 10px">
  <img width="350" height="208" src="https://raw.githubusercontent.com/encode/httpx/master/docs/img/butterfly.png" alt='HTTPX'>
</p>

<h1 align="center" style="font-size: 3rem; margin: -15px 0">
HTTPX
</h1>

---

<div align="center">
<p>
<a href="https://github.com/encode/httpx/actions">
    <img src="https://github.com/encode/httpx/workflows/Test%20Suite/badge.svg" alt="Test Suite">
</a>
<a href="https://pypi.org/project/httpx/">
    <img src="https://badge.fury.io/py/httpx.svg" alt="Package version">
</a>
</p>

<em>Python을 위한 차세대 HTTP 클라이언트.</em>
</div>

HTTPX는 Python 3용 완전한 기능을 갖춘 HTTP 클라이언트로, 동기 및 비동기 API를 제공하고 HTTP/1.1과 HTTP/2를 모두 지원합니다.

---

pip로 HTTPX를 설치합니다:

```shell
$ pip install httpx
```

이제 시작해 봅시다:

```pycon
>>> import httpx
>>> r = httpx.get('https://www.example.org/')
>>> r
<Response [200 OK]>
>>> r.status_code
200
>>> r.headers['content-type']
'text/html; charset=UTF-8'
>>> r.text
'<!doctype html>\n<html>\n<head>\n<title>Example Domain</title>...'
```

또는 명령줄 클라이언트를 사용할 수도 있습니다.

```shell
# The command line client is an optional dependency.
$ pip install 'httpx[cli]'
```

이제 명령줄에서 HTTPX를 직접 사용할 수 있습니다...

![httpx --help](../../httpx/img/httpx-help.png.webp)

요청 보내기...

![httpx http://httpbin.org/json](../../httpx/img/httpx-request.png.webp)

## 기능

HTTPX는 이미 검증된 `requests`의 사용성을 기반으로 하며, 다음을 제공합니다:

* 폭넓게 [requests와 호환되는 API](compatibility.md).
* 표준 동기 인터페이스. [필요한 경우 비동기도 지원](async.md)합니다.
* HTTP/1.1 [및 HTTP/2 지원](http2.md).
* [WSGI 애플리케이션](advanced/transports.md#wsgi-transport)이나 [ASGI 애플리케이션](advanced/transports.md#asgi-transport)에 직접 요청을 보내는 기능.
* 모든 곳에 적용되는 엄격한 타임아웃.
* 완전한 타입 어노테이션.
* 100% 테스트 커버리지.

여기에 `requests`의 모든 표준 기능이 더해집니다...

* 국제화 도메인 및 URL
* Keep-Alive 및 커넥션 풀링
* 쿠키가 유지되는 세션
* 브라우저 방식의 SSL 검증
* Basic/Digest 인증
* 우아한 키/값 쿠키
* 자동 압축 해제
* 자동 콘텐츠 디코딩
* 유니코드 응답 본문
* 멀티파트 파일 업로드
* HTTP(S) 프록시 지원
* 연결 타임아웃
* 스트리밍 다운로드
* .netrc 지원
* 청크 요청

## 문서

모든 기본 사항을 훑어보려면 [빠른 시작](quickstart.md)으로 이동하세요.

더 고급 주제는 **고급** 섹션,
[비동기 지원](async.md) 섹션 또는 [HTTP/2](http2.md) 섹션을 참조하세요.

[개발자 인터페이스](api.md)는 포괄적인 API 레퍼런스를 제공합니다.

HTTPX와 통합되는 도구를 알아보려면 [서드 파티 패키지](third_party_packages.md)를 참조하세요.

## 의존성

HTTPX 프로젝트는 다음의 훌륭한 라이브러리들에 의존합니다:

* `httpcore` - `httpx`의 하부 트랜스포트 구현.
  * `h11` - HTTP/1.1 지원.
* `certifi` - SSL 인증서.
* `idna` - 국제화 도메인 이름 지원.
* `sniffio` - 비동기 라이브러리 자동 감지.

다음은 선택적으로 설치할 수 있습니다:

* `h2` - HTTP/2 지원. *(선택 사항, `httpx[http2]` 사용)*
* `socksio` - SOCKS 프록시 지원. *(선택 사항, `httpx[socks]` 사용)*
* `rich` - 풍부한 터미널 출력 지원. *(선택 사항, `httpx[cli]` 사용)*
* `click` - 명령줄 클라이언트 지원. *(선택 사항, `httpx[cli]` 사용)*
* `brotli` 또는 `brotlicffi` - "brotli"로 압축된 응답의 디코딩. *(선택 사항, `httpx[brotli]` 사용)*
* `zstandard` - "zstd"로 압축된 응답의 디코딩. *(선택 사항, `httpx[zstd]` 사용)*

이 프로젝트의 상당 부분이 따르고 있는 API 구성에 대해서는 `requests`에,
저수준 네트워킹 세부 사항에 관한 많은 설계 영감에 대해서는 `urllib3`에
큰 공을 돌립니다.

## 설치

pip로 설치합니다:

```shell
$ pip install httpx
```

선택 사항인 HTTP/2 지원을 포함하려면 다음을 사용합니다:

```shell
$ pip install httpx[http2]
```

선택 사항인 brotli 및 zstandard 디코더 지원을 포함하려면 다음을 사용합니다:

```shell
$ pip install httpx[brotli,zstd]
```

HTTPX에는 Python 3.9 이상이 필요합니다.

[sync-support]: https://github.com/encode/httpx/issues/572
