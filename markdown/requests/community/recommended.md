<!-- 원문: https://requests.readthedocs.io/en/latest/community/recommended/ | Requests 2.34.2 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 권장 패키지와 확장

Requests에는 강력하고 유용한 다양한 타사 확장이 있습니다. 이 페이지에서는 그중 가장 좋은 몇 가지를 개괄합니다.

## Certifi CA 번들

[Certifi](https://github.com/certifi/python-certifi)는 TLS 호스트의 신원을 확인하면서 SSL 인증서의 신뢰성을 검증하기 위해 신중하게 선별한 루트 인증서 모음입니다. Requests 프로젝트에서 추출되었습니다.

## CacheControl

[CacheControl](https://cachecontrol.readthedocs.io/en/latest/)은 Requests에 완전한 HTTP 캐시를 추가하는 확장입니다. 이를 통해 웹 요청이 훨씬 더 효율적이 되며, 많은 웹 요청을 보낼 때는 항상 사용해야 합니다.

## Requests-Toolbelt

[Requests-Toolbelt](https://toolbelt.readthedocs.io/en/latest/index.html)는 일부 Requests 사용자가 원할 수 있지만 Requests 본체에는 속하지 않는 유틸리티 모음입니다. 이 라이브러리는 Requests 핵심 팀의 구성원이 적극적으로 유지 관리하며, 커뮤니티 내 사용자들이 가장 많이 요청한 기능을 반영합니다.

## Requests-Threads

[Requests-Threads](https://github.com/requests/requests-threads)는 Response 객체 대신 놀라운 Twisted의 어웨이터블 Deferred를 반환하는 Requests 세션입니다. 이를 통해 Python 3에서 `async`/`await` 키워드를 사용하거나, 원한다면 Twisted의 프로그래밍 스타일을 사용할 수 있습니다.

## Requests-OAuthlib

[requests-oauthlib](https://requests-oauthlib.readthedocs.io/en/latest/)를 사용하면 Requests에서 자동으로 OAuth 절차를 수행할 수 있습니다. 이는 OAuth를 사용하여 인증을 제공하는 많은 웹사이트에 유용합니다. 또한 특정 OAuth 제공자가 표준 명세와 다른 방식을 처리하는 많은 조정 기능을 제공합니다.

## Betamax

[Betamax](https://github.com/betamaxpy/betamax)는 NSA가 그럴 필요가 없도록 여러분의 HTTP 상호 작용을 기록합니다. Python-Requests만을 위해 설계된 VCR 모방품입니다.
