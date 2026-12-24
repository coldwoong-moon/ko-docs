<!-- 원문: https://requests.readthedocs.io/en/latest/community/faq/ | Requests 2.34.2 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 자주 묻는 질문

문서의 이 부분에서는 Requests에 대한 일반적인 질문에 답합니다.

## 인코딩된 데이터?

Requests는 gzip으로 인코딩된 응답의 압축을 자동으로 해제하고, 가능하면 응답 내용을 유니코드로 디코딩하기 위해 최선을 다합니다.

[brotli](https://pypi.org/project/Brotli/)나 [brotlicffi](https://pypi.org/project/brotlicffi/) 패키지가 설치되어 있으면, requests는 Brotli로 인코딩된 응답도 디코딩합니다.

필요한 경우 원시 응답(심지어 소켓까지)에 직접 접근할 수도 있습니다.

## 사용자 정의 User-Agent?

Requests를 사용하면 다른 HTTP 헤더와 함께 User-Agent 문자열을 쉽게 재정의할 수 있습니다. [헤더에 대한 문서](../user/quickstart.md#custom-headers)를 참조하세요.

## 왜 Httplib2가 아닌가요?

Chris Adams가 [Hacker News](https://news.ycombinator.com/item?id=2884406)에서 훌륭하게 요약했습니다:

> httplib2는 여러분이 requests를 사용해야 하는 이유 중 하나입니다. 클라이언트로서는 훨씬 훌륭하지만 문서화가 잘 되어 있지 않고, 기본적인 작업에도 여전히 너무 많은 코드가 필요합니다. httplib2가 하려는 일, 그리고 현대적인 HTTP 클라이언트를 만드는 데 어렵고 저수준인 골칫거리가 수없이 많다는 점은 인정하지만, 정말로 그냥 requests를 사용하세요. Kenneth Reitz는 매우 의욕적이며 간단한 일은 간단해야 한다는 것을 잘 이해하고 있는 반면, httplib2는 프로덕션 시스템을 만드는 데 사용해야 하는 것이라기보다는 학술적인 연습에 가깝게 느껴집니다[1].
>
> 공개 사항: 저는 requests AUTHORS 파일에 이름이 올라 있지만, 그 훌륭함의 약 0.0001% 정도에 대해서만 공로를 주장할 수 있습니다.
>
> 1. <https://code.google.com/p/httplib2/issues/detail?id=96> is a good example:
> an annoying bug that affected many people, there was a fix available for
> months, which worked great when I applied it in a fork and pounded a couple
> TB of data through it, but it took over a year to make it into trunk and
> even longer to make it onto PyPI where any other project which required ”
> httplib2” would get the working version.

## Python 3 지원?

네! Requests는 [공식적으로 지원되는 모든 Python 버전](https://devguide.python.org/versions/)과 최신 PyPy 릴리스를 지원합니다.

## Python 2 지원?

아니요! Requests 2.28.0부터 Requests는 더 이상 Python 2.7을 지원하지 않습니다. 마이그레이션할 수 없었던 사용자는 requests<2.28로 고정해야 합니다. 전체 정보는 [psf/requests#6023](https://github.com/psf/requests/issues/6023)에서 찾을 수 있습니다.

Python 2.7은 2020년 1월 1일부로 더 이상 버그 수정이나 보안 업데이트를 받지 않으므로, 사용자는 지금 지원되는 Python 3.x 버전으로 마이그레이션하는 것이 *강력히* 권장됩니다.

## “hostname doesn’t match” 오류란 무엇인가요?

이러한 오류는 [SSL 인증서 검증](../user/advanced.md#verification)이 서버가 응답한 인증서를 Requests가 접속하고 있다고 생각하는 호스트 이름과 일치시키지 못할 때 발생합니다. 서버의 SSL 설정이 올바르다고 확신하고(예: 브라우저로 사이트를 방문할 수 있어서) Python 2.7을 사용하고 있다면, 가능한 설명은 Server-Name-Indication이 필요하다는 것입니다.

[Server-Name-Indication](https://en.wikipedia.org/wiki/Server_Name_Indication), 즉 SNI는 클라이언트가 어떤 호스트 이름에 접속하고 있는지 서버에 알리는 SSL의 공식 확장입니다. 이는 서버가 [Virtual Hosting](https://en.wikipedia.org/wiki/Virtual_hosting)을 사용할 때 중요합니다. 이러한 서버가 둘 이상의 SSL 사이트를 호스팅하는 경우, 클라이언트가 접속하는 호스트 이름에 따라 적절한 인증서를 반환할 수 있어야 합니다.

Python 3에는 이미 SSL 모듈에 SNI에 대한 기본 지원이 포함되어 있습니다.
