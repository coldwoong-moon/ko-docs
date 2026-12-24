<!-- 원문: https://modelcontextprotocol.io/seps/973-expose-additional-metadata-for-implementations-res | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# SEP-973: 구현, 리소스, 도구, 프롬프트에 대한 추가 메타데이터 노출

구현, 리소스, 도구, 프롬프트에 대한 추가 메타데이터 노출

Final

Standards Track

!!! note "Note"

    이 SEP는 Final 상태에 도달했으며, 승인된 설계의 역사적 기록으로 보존됩니다. 확정 이후 프로토콜에 이루어진 변경은 여기에 반영되지 않습니다. 권위 있는 요구 사항은 [현재 명세](../specification/2026-07-28/index.md)와 그 변경 로그를 참고하세요.

| 항목 | 값 |
| --- | --- |
| **SEP** | 973 |
| **제목** | 구현, 리소스, 도구, 프롬프트에 대한 추가 메타데이터 노출 |
| **상태** | Final |
| **유형** | Standards Track |
| **작성일** | 2025-07-15 |
| **작성자** | [@jesselumarie](https://github.com/jesselumarie) |
| **후원자** | None |
| **PR** | [#973](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/973) |

---

## 초록

이 SEP는 두 개의 선택적 필드 `icons`와 `websiteUrl`을 추가할 것을 제안합니다. `icons`와 `websiteUrl`은 `Implementation` 스키마에 추가되어, 클라이언트가 서드파티 구현을 시각적으로 식별하고 해당 문서로 직접 링크할 수 있게 합니다. `icons` 매개변수는 `Tool`, `Resource`, `Prompt` 스키마에도 추가됩니다. 이는 모든 구현에서 서버와 클라이언트 모두 사용할 수 있지만, 처음에는 서버가 제공하는 구현에 사용될 것으로 예상합니다.

## 동기

### 현재 상태

현재 구현은 네임스페이스가 붙은 메타데이터만 노출하므로, 클라이언트는 시각적 단서 없이 일반적인 레이블을 표시할 수밖에 없습니다.

![이미지](https://github.com/user-attachments/assets/0708a467-ed16-4654-8017-47fc30df9b23)

### 제안하는 상태

제안하는 구현을 통해 시각적 어포던스와 문서 링크를 추가할 수 있으며, 이를 통해 어떤 서버/클라이언트가 구현(예: 슬래시 명령 인터페이스의 도구)을 제공하는지 시각적으로 더 쉽게 식별할 수 있습니다.

![이미지](https://github.com/user-attachments/assets/2989b847-8a35-4c49-bb73-d27828df4df6)

- **시각적 어포던스:** 아이콘은 어떤 도구나 리소스 소스가 사용 중인지 사용자에게 즉시 명확하게 보여 줍니다.
- **발견 가능성:** 문서 링크(`websiteUrl`)를 통해 클라이언트는 클릭 한 번으로 사용자를 더 많은 정보로 안내할 수 있습니다.

## 근거

이 설계는 웹 매니페스트(MDN)의 선행 작업을 기반으로 하며 커뮤니티 피드백을 통합합니다.

- **PR 통합:** PR #417과 PR #862의 변경을 하나의 일관된 개선으로 병합합니다.
- **유연한 아이콘 크기:** 다양한 클라이언트 UI 요구에 맞도록 여러 아이콘 크기(예: `48x48`, `96x96`, 벡터 형식의 경우 `any`)를 지원합니다.
- **선택적 필드:** 두 필드를 모두 선택 사항으로 만들어 기존 구현이 완전히 호환되게 합니다.

## 명세

`Implementation` 객체를 다음과 같이 확장합니다.

```typescript
/**
 * A url pointing to an icon URL or a base64-encoded data URI
 *
 * Clients that support rendering icons MUST support at least the following MIME types:
 * - image/png - PNG images (safe, universal compatibility)
 * - image/jpeg (and image/jpg) - JPEG images (safe, universal compatibility)
 *
 * Clients that support rendering icons SHOULD also support:
 * - image/svg+xml - SVG images (scalable but requires security precautions)
 * - image/webp - WebP images (modern, efficient format)
 */
export interface Icon {
  /**
   * A standard URI pointing to an icon resource.
   *
   * Consumers MUST takes steps to ensure URLs serving icons are from the
   * same domain as the client/server or a trusted domain.
   *
   * Consumers MUST take appropriate precautions when consuming SVGs as they can contain
   * executable JavaScript
   *
   * @format uri
   */
  src: string;
  /** Optional override if the server’s MIME type is missing or generic. */
  mimeType?: string;
  /** e.g. "48x48", "any" (for SVG), or "48x48 96x96" */
  sizes?: string;
}

/**
 * Describes the MCP implementation
 */
export interface Implementation extends BaseMetadata {
  version: string;
  /**
   * An optional list of icons for this implementation.
   * This can be used by clients to display the implementation in a user interface.
   * Each icon should have a `kind` property that specifies whether it is a data representation or a URL source, a `src` property that points to the icon file or data representation, and may also include a `mimeType` and `sizes` property.
   * The `mimeType` property should be a valid MIME type for the icon file, such as "image/png" or "image/svg+xml".
   * The `sizes` property should be a string that specifies one or more sizes at which the icon file can be used, such as "48x48" or "any" for scalable formats like SVG.
   * The `sizes` property is optional, and if not provided, the client should assume that the icon can be used at any size.
   */
  icons?: Icon[];
  /**
   * An optional URL of the website for this implementation.
   *
   * Consumers MUST takes steps to ensure URLs serving icons are from the
   * same domain as the client/server or a trusted domain.
   *
   * Consumers MUST take appropriate precautions when consuming SVGs as they can contain
   * executable JavaScript
   *
   * @format: uri
   */
  websiteUrl?: string;
}
```

`Tool`, `Resource`, `Prompt` 인터페이스를 다음 타입으로 확장합니다.

```typescript
  /**
   * An optional list of icons for a resource.
   * This can be used by clients to display the resource's icon in a user interface.
   * Each icon should have a `kind` property that specifies whether it is a data representation or a URL source, a `src` property that points to the icon file or data representation, and may also include a `mimeType` and `sizes` property.
   * The `mimeType` property should be a valid MIME type for the icon file, such as "image/png" or "image/svg+xml".
   * The `sizes` property should be a string that specifies one or more sizes at which the icon file can be used, such as "48x48" or "any" for scalable formats like SVG.
   * The `sizes` property is optional, and if not provided, the client should assume that the icon can be used at any size.
   */
  icons?: Icon[];
```

## 하위 호환성

icons와 websiteUrl은 모두 선택적 필드입니다. 이를 무시하는 클라이언트는 기존 동작으로 대체합니다.

## 보안 영향

이 제안이 새로운 보안 영향을 가져오지는 않을 것입니다.
