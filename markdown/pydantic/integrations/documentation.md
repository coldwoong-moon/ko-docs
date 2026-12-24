<!-- 원문: https://docs.pydantic.dev/2.14/integrations/documentation/ | Pydantic 2.14.4 | 라이선스: MIT | 번역 상태: 완료 -->

Pydantic은 문서화에 [MkDocs](https://www.mkdocs.org/)와
[mkdocstrings](https://mkdocstrings.github.io/)를 함께 사용합니다. 따라서 Pydantic의
Sphinx 객체 인벤토리를 활용하여 Pydantic API 문서를 상호 참조할 수 있습니다.

=== "Sphinx"

    [Sphinx 설정](https://www.sphinx-doc.org/en/master/usage/configuration.html)에서
    [`intersphinx` 확장 설정](https://www.sphinx-doc.org/en/master/usage/extensions/intersphinx.html#configuration)에 다음을 추가하세요:

    ```python {test="skip"}
    intersphinx_mapping = {
        'pydantic': ('https://pydantic.dev/docs/validation/latest', None),  # (1)!
    }
    ```

    1. `latest` 대신 `dev`를 사용하여 [`main`](https://github.com/pydantic/pydantic/tree/main) 브랜치와 같은 최신 상태의
       최신 문서 빌드를 대상으로 할 수도 있습니다.

=== "mkdocstrings"

    [MkDocs 설정](https://www.mkdocs.org/user-guide/configuration/)에서 다음 임포트를
    [mkdocstrings 플러그인 설정](https://mkdocstrings.github.io/usage/#cross-references-to-other-projects-inventories)에 추가하세요:

    ```yaml
    plugins:
    - mkdocstrings:
        handlers:
          python:
            import:
            - https://pydantic.dev/docs/validation/latest/objects.inv  # (1)!
    ```

    1. `latest` 대신 `dev`를 사용하여 [`main`](https://github.com/pydantic/pydantic/tree/main) 브랜치와 같은 최신 상태의
       최신 문서 빌드를 대상으로 할 수도 있습니다.
