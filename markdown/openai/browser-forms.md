<!-- 원문: https://github.com/openai/openai-python/blob/v3.76.1/docs/browser-forms.md | OpenAI SDK 3.76.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 브라우저 양식 필드

BrowserDriver는 필드를 문자 그대로 교체하는 `type`, 현재 컨트롤 참조에 대한 `click`, 옵션 값에 대한 `select_option`을 구현할 수 있습니다. SDK는 매번 변경하기 전에 등록된 확인 콜백에 묻습니다. 어떤 네이티브 컨트롤을 지원하는지는 드라이버가 결정합니다.

구조화된 읽기는 `button`, `textbox`, `combobox`뿐 아니라 `checkbox`, `radio`, `slider`, `listbox`도 보고할 수 있습니다. 체크박스와 라디오 요소는 불리언 `checked`를, 리스트박스 옵션은 불리언 `selected`를 포함할 수 있습니다. 값은 문자열로 유지됩니다. SDK는 알려진 필드를 검증하고 복사하며, 반환된 컨트롤이나 옵션의 개수에 고정된 한도를 두지 않습니다.

필드의 개인 정보 보호와 참조의 동일성은 드라이버가 책임집니다. 브라우저가 제공한다는 이유만으로 비밀번호, 파일, 비공개 값을 노출하지 마세요. 필드를 변경하기 전에 선택 요청 전체를 검증하세요. 비활성화/읽기 전용 상태를 확인하고, 운영자가 결정하는 동안 무효화된 참조를 거부하세요. 전환 결과가 불확실하면 재시도하지 말고 세션을 살펴보거나 폐기하세요.

[Fieldwork 예제](https://github.com/openai/openai-python/blob/v3.76.1/examples/browser-use-demo/README.md)는 자신이 소유한 예약 양식의 텍스트, 선택, 제출 컨트롤만 구현합니다.
