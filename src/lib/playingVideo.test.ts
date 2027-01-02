import {playingStartOf, startPlaying} from "@/lib/playingVideo";

describe("playingVideo", () => {
  it("再生中のカードだけが開始秒数を返す", () => {
    const playing = startPlaying("2027-01-01:video-a", 120);
    expect(playingStartOf(playing, "2027-01-01:video-a")).toBe(120);
    expect(playingStartOf(playing, "2027-01-01:video-b")).toBeNull();
  });

  it("別のカードで再生を始めると前のカードは止まる", () => {
    const first = startPlaying("2027-01-01:video-a", 0);
    const second = startPlaying("2027-01-02:video-b", 30);
    expect(playingStartOf(second, "2027-01-01:video-a")).toBeNull();
    expect(playingStartOf(second, "2027-01-02:video-b")).toBe(30);
    expect(first.cardKey).toBe("2027-01-01:video-a");
  });

  it("同じカードで曲を変えると開始秒数が切り替わる", () => {
    const playing = startPlaying("2027-01-01:video-a", 300);
    expect(playingStartOf(playing, "2027-01-01:video-a")).toBe(300);
  });

  it("何も再生していないときは null を返す", () => {
    expect(playingStartOf(null, "2027-01-01:video-a")).toBeNull();
  });
});
