<!-- 원문: https://scikit-learn.org/stable/developers/callbacks.html | scikit-learn 1.10.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 콜백 API로 개발하기

scikit-learn은 호환되는 추정기에서 내장 콜백이나 사용자 정의 콜백을 사용할 수 있는 [콜백](../glossary.md#term-callback) API를 제공합니다. 이 절은 콜백을 구현하거나 추정기에 콜백 지원을 추가하려는 개발자를 위한 것입니다. 콜백에 관한 일반적인 소개와 사용 방법은 [사용자 안내서](../callbacks.md#callbacks-user)를 참고하세요.

- [추정기에 콜백 지원 구현하기](callback_support.md)
  - [CallbackSupportMixin 클래스](callback_support.md#the-callbacksupportmixin-class)
  - [CallbackContext 클래스](callback_support.md#the-callbackcontext-class)
  - [with_callbacks 데코레이터](callback_support.md#the-with-callbacks-decorator)
  - [최소 예제](callback_support.md#minimal-example)
  - [테스트](callback_support.md#testing)
- [콜백 개발하기](developing_callbacks.md)
  - [콜백 클래스](developing_callbacks.md#the-callback-class)
  - [메타데이터 요청하기](developing_callbacks.md#requesting-metadata)
  - [자동 전파 콜백](developing_callbacks.md#auto-propagated-callbacks)
  - [콜백 공유 상태](developing_callbacks.md#callback-shared-state)
  - [최소 예제](developing_callbacks.md#minimal-example)
