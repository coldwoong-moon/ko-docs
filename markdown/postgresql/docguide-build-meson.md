<!-- 원문: https://www.postgresql.org/docs/19/docguide-build-meson.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# J.4. Meson으로 문서 빌드하기 {#DOCGUIDE-BUILD-MESON}

Meson으로 문서를 빌드하려면 다음 명령 중 하나를 실행하기 전에 `build` 디렉터리로 이동하거나, 명령에 `-C build`를 추가하세요.

문서의 HTML 버전만 빌드하려면 다음과 같이 합니다.

```text
build$ ninja html
```

다른 문서 타깃의 목록은 [17.4.4.3절](install-meson.md#TARGETS-MESON-DOCUMENTATION)을 참고하세요. 출력은 하위 디렉터리 `build/doc/src/sgml`에 생성됩니다.
