// Tên tập và ảnh bìa lấy từ các reel công khai của Hắc Hóa Studio.
// Thứ tự giữ nguyên như trang Facebook tại thời điểm nhập; không suy đoán ngày đăng/thời lượng.
export const sourcePage = 'https://www.facebook.com/hachoastudio/reels/';
export const youtube = 'https://www.youtube.com/@HacHoaStudio1';
export const genres = ['Tất cả','Hoàn Thành','Nữ Chính','Nam Chính','Tu Tiên','Hài Hước','Xuyên Không','Main Có Não','Vả mặt','Tình Cảm','Hệ Thống','Nghịch tập','Hiện Đại','Đô thị dị năng','Vô địch lưu','Xuyên Thư','Mạt thế','Trọng sinh','Fantasy','Kinh Dị','Võ hiệp','Võng du','Học đường','Ngự thú','Vô hạn lưu','Thế giới động vật','Phiêu lưu'];
const series = {
  tinhban: { title:'Cuộc Phiêu Lưu Của Tinh Ban', tags:['Phiêu lưu','Thế giới động vật'], description:'Theo dõi hành trình của Tinh Ban và thế giới động vật qua các tập phim do Hắc Hoá Studio chia sẻ.' },
  thucung: { title:'Văn Phòng Chuyển Kiếp Thú Cưng', tags:['Thế giới động vật','Tình Cảm','Hiện Đại'], description:'Những câu chuyện về thú cưng tại Văn Phòng Chuyển Kiếp. Chọn một tập bên dưới để xem trên Facebook của Hắc Hoá Studio.' },
  longgiam: { title:'Lồng Giam Quỷ Dị', tags:['Kinh Dị','Fantasy'], description:'Khám phá Lồng Giam Quỷ Dị trên Hắc Hoá Studio. Các phần phim đã được liên kết bên dưới để bạn tiện theo dõi.' },
  short: { title:'Thước Phim Thế Giới Động Vật', tags:['Thế giới động vật','Hiện Đại'], description:'Thước phim ngắn từ trang Facebook Hắc Hoá Studio.' }
};
const rows = [
  ['1461735772125697','tinhban','Tập 1 – 35','070dea97cf1c5d56','320K',320000],
  ['1820352535745926','thucung','Tập 5 – 6','84c637394aec1ec9','3,3K',3300],
  ['1181951761191291','tinhban','Tập 41 – 45','f6496da2fe8db344','97K',97000],
  ['1421523293140856','thucung','Tập 4','692bed97d5fd3736','2,8K',2800],
  ['1180874357850358','thucung','Tập 3','6b7f0ffbb5fe3f5a','2K',2000],
  ['1186474033716646','thucung','Tập 2','6fb29d6ac5425b36','2K',2000],
  ['2067966897196495','thucung','Tập 1','31419f7e14ba6dc8','1,6K',1600],
  ['2650106965488950','short','Reel ngắn','56b53847f99f001e','11K',11000],
  ['1343470944519923','longgiam','Tập 1 – 11','55e3917efa7ef297','8K',8000],
  ['1840581393865526','longgiam','Tập 1 – 3','9029862bf4ba23f5','2,7K',2700]
];
export const movies = rows.map(([id,seriesId,episode,asset,views,viewCount],order)=>({id,seriesId,...series[seriesId],episode,image:`assets/${asset}.jpg`,views,viewCount,order,type:'Siêu thực',url:`https://www.facebook.com/reel/${id}/`}));
