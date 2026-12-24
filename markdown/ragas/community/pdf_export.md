<!-- 원문: https://docs.ragas.io/en/stable/community/pdf_export/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# PDF 내보내기

## 목적
PDF 내보내기 기능은 `mkdocs-to-pdf` 플러그인과 함께 MkDocs를 사용해 전체 Ragas 문서를 하나의 PDF 파일로 빌드합니다.

## 사용법

구현은 두 개의 별도 MkDocs 구성을 사용합니다.

- 표준 HTML 빌드를 위한 `mkdocs.yml`(PDF 의존성 필요 없음)
- 기본 구성을 상속하고 PDF 플러그인을 추가하는 `mkdocs-pdf.yml`

PDF 문서를 빌드합니다.
```bash
make build-docs-pdf
```

생성된 PDF는 `site/pdf/document.pdf`에서 볼 수 있습니다.

HTML 문서만 빌드합니다.
```bash
make build-docs
```

`make build-docs-pdf` 명령은 빌드하기 전에 시스템 의존성을 자동으로 확인합니다.

## PDF의 Mermaid 다이어그램(오프라인)
Mermaid 다이어그램은 PDF를 빌드하는 동안 **오프라인으로** 렌더링됩니다(WeasyPrint가 실행되기 전에 SVG로 변환). 이를 위해 WeasyPrint 외에 몇 가지 추가 의존성이 필요합니다.

### 필요한 도구
- Node.js(Mermaid 도구를 실행하는 데 필요).
- `@mermaid-js/mermaid-cli`로 설치하는 Mermaid CLI(`mmdc`).
- Puppeteer용 헤드리스 브라우저(권장: `chrome-headless-shell`).


## 현재 제한 사항

**시스템 의존성**: WeasyPrint에는 따로 설치해야 하는 OS별 시스템 라이브러리(Pango, Cairo)가 필요합니다. 문제가 발생하면 [WeasyPrint 설정 안내](https://doc.courtbouillon.org/weasyprint/stable/first_steps.html)와 [문제 해결 안내서](https://doc.courtbouillon.org/weasyprint/stable/first_steps.html#troubleshooting)를 참고하세요.

**ReadTheDocs**: 현재 ReadTheDocs 빌드 구성에서는 PDF 생성이 활성화되어 있지 않습니다.
