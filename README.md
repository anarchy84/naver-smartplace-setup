# 네이버 스마트플레이스 운영 스킬

Claude Code에 매장의 가격표와 시간표를 건네면 어떤 값을 어디에 넣을지 정리하고, 요청하면 로그인된 네이버 스마트플레이스 관리자 화면에서 작업하는 스킬입니다. 예약자 관리, 톡톡 상담, 매장 사진도 같은 명령으로 다룰 수 있습니다.

## 영상 따라 하기

Mac에서 Git과 Claude Code를 사용할 수 있으면 아래 명령으로 개인 스킬 폴더에 설치할 수 있습니다.

```bash
mkdir -p "$HOME/.claude/skills"
git clone https://github.com/anarchy84/naver-smartplace-setup.git "$HOME/.claude/skills/naver-smartplace-setup"
```

새 Claude Code 세션에서 아래 한 줄을 입력하세요. 가상 매장을 사용하는 예시여서 네이버에 로그인하지 않아도 설정 계획을 확인할 수 있습니다.

```text
/naver-smartplace-setup 가상의 ‘예시 살롱’이야. 커트 3만 원·40분은 디자이너 A 담당. 영업은 화~토 10~20시, 예약은 10~18시, 예약 점심은 13~14시야. 사이트 접속과 저장 없이 지도 영업시간, 담당자 예약시간, 시술 설정을 표로 정리해줘.
```

## 실제 매장에서 사용하기

사장님께 아래 양식을 보내면 시술명·가격·소요시간·담당자·예약 가능 시간을 한 번에 받을 수 있습니다. 받은 답변을 Claude Code에 붙여 넣고 적용할 매장과 작업을 지정하세요. [사장님께 보낼 입력 양식](owner-intake.txt)

실제 관리자 화면을 조작하려면 Mac에 에고 브라우저를 설치하고 `ego-browser skill`이 실행되는지 확인하세요. 에고에서 관리 권한이 있는 네이버 계정에 로그인하세요. 톡톡을 쓰는 매장은 해당 채널의 관리자 권한도 필요합니다. [에고 브라우저 다운로드](https://lite.ego.app/) · [Claude Code 스킬 안내](https://code.claude.com/docs/en/skills) · [네이버 스마트플레이스](https://new.smartplace.naver.com/)

| 맡길 일 | 요청 예시 |
|---|---|
| 매장 정보·영업시간 | “이번 토요일은 지도 영업시간만 18시까지로 바꿔줘.” |
| 시술·예약상품 | “이 가격표를 보고 시술별 판매가·소요시간·담당자를 대조해줘.” |
| 예약자·일정 관리 | “내일 미확정 예약을 조회해줘. 예약 상태는 그대로 둬.” |
| 톡톡 | “미답변 문의의 답장 초안을 써줘. 전송은 내가 검토한 뒤 할게.” |
| 사진 | “첨부한 외관 사진을 대표로, 내부 사진을 그 뒤에 배치할 순서를 보여줘.” |

실행 가능 범위는 업종, 예약 유형, 계정 권한에 따라 달라집니다. 작업별 절차와 네이버 공식 도움말은 [스킬 본문](SKILL.md)에서 확인할 수 있습니다.

---

**만든 사람: 인디해커 제스토코스트** · 기획부터 개발·영상·마케팅까지 AI로 혼자 다 하는 1인 개발자

[유튜브 @jesto_cost](https://www.youtube.com/@jesto_cost) · [jestocost.kr](https://jestocost.kr/?utm_source=github&utm_medium=readme&utm_campaign=naver-smartplace-setup) · [무료 플레이스 점검 키트](https://jestocost.kr/ebook/naver-place?utm_source=github&utm_medium=readme&utm_campaign=naver-smartplace-setup) · [다른 무료 스킬](https://github.com/anarchy84)
