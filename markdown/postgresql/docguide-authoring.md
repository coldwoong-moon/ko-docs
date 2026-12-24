<!-- 원문: https://www.postgresql.org/docs/19/docguide-authoring.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# J.5. 문서 작성 {#DOCGUIDE-AUTHORING}

문서 소스는 XML 편집 모드가 있는 편집기로 수정하는 것이 가장 편리하며, 편집기가 XML 스키마 언어를 어느 정도 인식하여 DocBook 구문을 구체적으로 알 수 있으면 더욱 좋습니다.

역사적인 이유로 문서 소스 파일은 현재 XML 파일인데도 `.sgml` 확장자로 이름이 지정되어 있다는 점에 유의하세요. 따라서 올바른 모드를 설정하려면 편집기 구성을 조정해야 할 수도 있습니다.

## J.5.1. Emacs {#DOCGUIDE-AUTHORING-EMACS}

Emacs와 함께 제공되는 nXML Mode는 Emacs로 XML 문서를 편집할 때 가장 흔히 사용하는 모드입니다. 이 모드를 사용하면 Emacs로 태그를 삽입하고 마크업 일관성을 검사할 수 있으며, 별도 설정 없이 DocBook을 지원합니다. 자세한 문서는 [nXML 매뉴얼](https://www.gnu.org/software/emacs/manual/html_mono/nxml-mode.html)을 확인하세요.

`src/tools/editors/emacs.samples`에 이 모드의 권장 설정이 들어 있습니다.
