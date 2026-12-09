import { NgModule } from '@angular/core';
import { BrowserModule, provideClientHydration } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';
import { provideHttpClient, withFetch } from '@angular/common/http';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { HomeComponent } from './home/home.component';
import { FooterComponent } from './footer/footer.component';
import { TrendingComponent } from './trending/trending.component';
import { NavComponent } from './nav/nav.component';
import { TralerComponent } from './traler/traler.component';
import { PopularComponent } from './popular/popular.component';
import { HeaderComponent } from './header/header.component';
import { PagesComponent } from './pages/pages.component';
import { SearchpageComponent } from './searchpage/searchpage.component';
import { MovieDetailsComponent } from './movie-details/movie-details.component';
import { TvDetailsComponent } from './tv-details/tv-details.component';
import { MovieCardComponent } from './components/movie-card/movie-card.component';
import { MovieCarouselComponent } from './components/movie-carousel/movie-carousel.component';
import { QuickViewModalComponent } from './components/quick-view-modal/quick-view-modal.component';
import { GenresComponent } from './genres/genres.component';
import { WatchlistComponent } from './watchlist/watchlist.component';

@NgModule({
  declarations: [
    AppComponent,
    HomeComponent,
    FooterComponent,
    TrendingComponent,
    NavComponent,
    TralerComponent,
    PopularComponent,
    HeaderComponent,
    PagesComponent,
    SearchpageComponent,
    MovieDetailsComponent,
    TvDetailsComponent,
    MovieCardComponent,
    MovieCarouselComponent,
    QuickViewModalComponent,
    GenresComponent,
    WatchlistComponent,
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    FormsModule,
  ],
  providers: [
    provideClientHydration(),
    provideHttpClient(withFetch()),
  ],
  bootstrap: [AppComponent],
})
export class AppModule {}
