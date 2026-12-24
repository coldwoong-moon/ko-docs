<!-- 원문: https://docs.pydantic.dev/2.14/integrations/pycharm/ | Pydantic 2.14.4 | 라이선스: MIT | 번역 상태: 완료 -->

pydantic은 별도의 설정 없이도 모든 IDE에서 잘 동작하지만, 개선된 pydantic 통합을 제공하는
[PyCharm 플러그인](https://plugins.jetbrains.com/plugin/12861-pydantic)을
PyCharm용 JetBrains 플러그인 저장소에서 사용할 수 있습니다.
플러그인 마켓플레이스에서 플러그인을 무료로 설치할 수 있습니다
(PyCharm의 Preferences -> Plugin -> Marketplace -> "pydantic" 검색).

플러그인은 현재 다음 기능을 지원합니다:

* `pydantic.BaseModel.__init__`에 대해:
    * 검사
    * 자동 완성
    * 타입 검사

* `pydantic.BaseModel`의 필드에 대해:
    * 필드 이름을 리팩터링으로 변경하면 `__init__` 호출이 업데이트되고 서브클래스와 슈퍼클래스에 영향을 줍니다
    * `__init__` 키워드 인자의 이름을 리팩터링으로 변경하면 필드 이름이 업데이트되고 서브클래스와 슈퍼클래스에 영향을 줍니다

자세한 내용은
[공식 플러그인 페이지](https://plugins.jetbrains.com/plugin/12861-pydantic)와
[Github 저장소](https://github.com/koxudaxi/pydantic-pycharm-plugin)에서 찾을 수 있습니다.
